-- Supabase Podatkovna Shema za Elektro Spletno Trgovino

-- Omogoči UUID razširitev
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 1. TABELA: PROFILI UPORABNIKOV
CREATE TABLE IF NOT EXISTS public.profiles (
    id UUID REFERENCES auth.users(id) ON DELETE CASCADE PRIMARY KEY,
    full_name TEXT NOT NULL,
    email TEXT NOT NULL,
    role TEXT NOT NULL DEFAULT 'customer' CHECK (role IN ('customer', 'admin')),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- Omogoči RLS (Row Level Security)
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

-- Profili so javno berljivi, uporabnik pa lahko ureja le svoj profil
CREATE POLICY "Profili so javno berljivi." ON public.profiles
    FOR SELECT USING (true);

CREATE POLICY "Uporabniki lahko urejajo lastne profile." ON public.profiles
    FOR UPDATE USING (auth.uid() = id);

-- Samodejni profil ob registraciji v auth.users
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, full_name, email, role)
  VALUES (
    new.id,
    COALESCE(new.raw_user_meta_data->>'full_name', 'Nov Uporabnik'),
    new.email,
    COALESCE(new.raw_user_meta_data->>'role', 'customer')
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE OR REPLACE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();


-- 2. TABELA: KATEGORIJE
CREATE TABLE IF NOT EXISTS public.categories (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name TEXT NOT NULL,
    slug TEXT NOT NULL UNIQUE,
    description TEXT,
    image_url TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Kategorije so javno berljive." ON public.categories
    FOR SELECT USING (true);

CREATE POLICY "Le admini lahko urejajo kategorije." ON public.categories
    FOR ALL USING (
        EXISTS (
            SELECT 1 FROM public.profiles 
            WHERE profiles.id = auth.uid() AND profiles.role = 'admin'
        )
    );


-- 3. TABELA: IZDELKI (Products)
CREATE TABLE IF NOT EXISTS public.products (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name TEXT NOT NULL,
    slug TEXT NOT NULL UNIQUE,
    description TEXT,
    price DECIMAL(10, 2) NOT NULL,
    stock INTEGER NOT NULL DEFAULT 0,
    images TEXT[] DEFAULT '{}'::TEXT[],
    category_id UUID REFERENCES public.categories(id) ON DELETE SET NULL,
    brand TEXT,
    attributes JSONB DEFAULT '{}'::JSONB, -- Npr. {"napetost": "18V", "moc": "800W"}
    active BOOLEAN NOT NULL DEFAULT true,
    supplier_id TEXT,
    supplier_sku TEXT,
    supplier_api_url TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Aktivni izdelki so javno berljivi." ON public.products
    FOR SELECT USING (active = true);

CREATE POLICY "Le admini lahko upravljajo z izdelki." ON public.products
    FOR ALL USING (
        EXISTS (
            SELECT 1 FROM public.profiles 
            WHERE profiles.id = auth.uid() AND profiles.role = 'admin'
        )
    );


-- 4. TABELA: NAROČILA (Orders)
CREATE TABLE IF NOT EXISTS public.orders (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
    status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'paid', 'shipped', 'cancelled')),
    total_amount DECIMAL(10, 2) NOT NULL,
    shipping_address TEXT NOT NULL,
    email TEXT NOT NULL,
    phone TEXT,
    stripe_payment_intent_id TEXT,
    dropship_status TEXT NOT NULL DEFAULT 'none',
    supplier_order_id TEXT,
    tracking_number TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Uporabniki lahko vidijo svoja naročila." ON public.orders
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Le admini lahko urejajo vsa naročila." ON public.orders
    FOR ALL USING (
        EXISTS (
            SELECT 1 FROM public.profiles 
            WHERE profiles.id = auth.uid() AND profiles.role = 'admin'
        )
    );


-- 5. TABELA: POSTAVKE NAROČILA (Order Items)
CREATE TABLE IF NOT EXISTS public.order_items (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    order_id UUID REFERENCES public.orders(id) ON DELETE CASCADE NOT NULL,
    product_id UUID REFERENCES public.products(id) ON DELETE SET NULL,
    quantity INTEGER NOT NULL CHECK (quantity > 0),
    price DECIMAL(10, 2) NOT NULL
);

ALTER TABLE public.order_items ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Uporabniki lahko vidijo svoje postavke naročil." ON public.order_items
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM public.orders 
            WHERE orders.id = order_items.order_id AND orders.user_id = auth.uid()
        )
    );

CREATE POLICY "Le admini lahko upravljajo s postavkami naročil." ON public.order_items
    FOR ALL USING (
        EXISTS (
            SELECT 1 FROM public.profiles 
            WHERE profiles.id = auth.uid() AND profiles.role = 'admin'
        )
    );


-- VSTAVITEV ZAČETNIH PODATKOV (KATEGORIJE & IZDELKI)
INSERT INTO public.categories (name, slug, description, image_url) VALUES
('Električno orodje', 'elektricno-orodje', 'Vrtalniki, brusilniki, žage in druga orodja vrhunskih proizvajalcev.', 'https://images.unsplash.com/photo-1504148455328-c376907d081c?auto=format&fit=crop&q=80&w=400'),
('Elektromaterial', 'elektromaterial', 'Kabli, vodniki, razdelilne doze in instalacijski material.', 'https://images.unsplash.com/photo-1558346490-a72e53ae2d4f?auto=format&fit=crop&q=80&w=400'),
('Stikala in vtičnice', 'stikala-in-vticnice', 'Modularna in klasična stikala ter vtičnice za vsak dom.', 'https://images.unsplash.com/photo-1621905251189-08b45d6a269e?auto=format&fit=crop&q=80&w=400'),
('Svetila', 'svetila', 'Varčne LED sijalke, paneli in zunanji reflektorji.', 'https://images.unsplash.com/photo-1565814329452-e1efa11c5b89?auto=format&fit=crop&q=80&w=400')
ON CONFLICT (slug) DO NOTHING;

-- Pomožna poizvedba za pridobitev UUID-jev kategorij
DO $$
DECLARE
    kat_orodje UUID;
    kat_material UUID;
    kat_stikala UUID;
    kat_svetila UUID;
BEGIN
    SELECT id INTO kat_orodje FROM public.categories WHERE slug = 'elektricno-orodje';
    SELECT id INTO kat_material FROM public.categories WHERE slug = 'elektromaterial';
    SELECT id INTO kat_stikala FROM public.categories WHERE slug = 'stikala-in-vticnice';
    SELECT id INTO kat_svetila FROM public.categories WHERE slug = 'svetila';

    -- Vstavljanje izdelkov
    INSERT INTO public.products (name, slug, description, price, stock, brand, category_id, images, attributes) VALUES
    ('Akumulatorski vrtalni vijačnik DeWalt DCD791P2', 'dewalt-dcd791p2', 'Izjemno močan 18V akumulatorski vrtalnik z dvema 5.0Ah baterijama in kovčkom. Brezkrtačni motor zagotavlja daljšo življenjsko dobo.', 249.99, 15, 'DeWalt', kat_orodje, ARRAY['https://images.unsplash.com/photo-1504148455328-c376907d081c?auto=format&fit=crop&q=80&w=400'], '{"Napetost": "18V", "Baterija": "2x 5.0Ah Li-Ion", "Navor": "70 Nm"}'),
    ('Kotni brusilnik Makita GA5030R', 'makita-ga5030r', 'Kompakten in lahek kotni brusilnik z močjo 720W. Ergonomsko oblikovano ohišje za lažje delo.', 69.90, 24, 'Makita', kat_orodje, ARRAY['https://images.unsplash.com/photo-1572981779307-38b8cabb2407?auto=format&fit=crop&q=80&w=400'], '{"Moč": "720W", "Premer plošče": "125 mm", "Teža": "1.8 kg"}'),
    ('Kabel NYM-J 3G1.5 mm² - 100m', 'kabel-nym-j-3g1-5-100m', 'Instalacijski baker kabel za nadometno ali podometno polaganje v suhih in vlažnih prostorih. Dolžina koluta: 100m.', 55.00, 50, 'Eurocable', kat_material, ARRAY['https://images.unsplash.com/photo-1558346490-a72e53ae2d4f?auto=format&fit=crop&q=80&w=400'], '{"Presek": "3x1.5 mm²", "Dolžina": "100m", "Material": "Baker (Cu)"}'),
    ('Modularno stikalo TEM Modul 1M', 'tem-modul-stikalo-1m', 'Enopolno stikalo širine 1 modul. Elegantna bela barva, enostavna klik montaža na nosilec.', 2.10, 150, 'TEM Čatež', kat_stikala, ARRAY['https://images.unsplash.com/photo-1621905251189-08b45d6a269e?auto=format&fit=crop&q=80&w=400'], '{"Tip": "Enopolno", "Velikost": "1M", "Tok": "16A"}'),
    ('LED panel 24W nevtralno bela', 'led-panel-24w-nadometni', 'Okrogel nadometni LED panel moči 24W z nevtralno belo svetlobo (4000K). Idealen za dnevne sobe, hodnike in pisarne.', 18.50, 40, 'Optonica', kat_svetila, ARRAY['https://images.unsplash.com/photo-1565814329452-e1efa11c5b89?auto=format&fit=crop&q=80&w=400'], '{"Moč": "24W", "Barva svetlobe": "4000K (Nevtralna)", "Svetilnost": "2100 lm"}')
    ON CONFLICT (slug) DO NOTHING;
END $$;
