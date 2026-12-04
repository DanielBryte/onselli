import CreatorNav from '../../../CreatorNav';
import EditProductForm from './EditProductForm';

export default async function EditProductPage({ params }: { params: Promise<{ productId: string }> }) {
  const { productId } = await params;
  return <main className="creator-dashboard min-h-dvh min-w-0 overflow-x-clip bg-[#f0f1f3] font-[var(--font-manrope)] text-[#111827]">
    <CreatorNav desktopHidden />
    <div className="creator-dashboard__main min-h-dvh min-w-0 w-full bg-[#f0f1f3]">
      <EditProductForm productId={productId}/>
    </div>
  </main>;
}
