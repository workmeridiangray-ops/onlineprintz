import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { StoreProvider } from "@/lib/store-context";
import { storeCatalog } from "@/lib/server/store";

export const dynamic = "force-dynamic";

export default async function StoreLayout({ children }: { children: React.ReactNode }) {
  const store = await storeCatalog();
  return (
    <StoreProvider value={store}>
      <Header />
      <main>{children}</main>
      <Footer categories={store.categories} settings={store.settings} />
    </StoreProvider>
  );
}
