import { WorkspaceTopbar } from '@/app/workspace/WorkspaceTopbar';
import Link from 'next/link';
import CreatorNav from '../../../CreatorNav';
import DigitalFileManager from './DigitalFileManager';

export default async function ProductFilesPage({ params }: { params: Promise<{ productId: string }> }) {
  const { productId } = await params;
  return <main className="creator-dashboard grid min-h-dvh min-w-0 grid-cols-[270px_minmax(0,1fr)] bg-[#f7f8f6] font-[var(--font-manrope)] text-[#111827] has-[.is-collapsed]:grid-cols-[76px_minmax(0,1fr)] max-[1023px]:block max-[1023px]:min-h-dvh max-[1023px]:overflow-x-clip"><CreatorNav/><div className="creator-dashboard__main min-w-0 bg-white max-[1023px]:w-full">
    <WorkspaceTopbar><div className="creator-breadcrumb flex min-w-0 max-w-full flex-wrap items-center gap-[11px] text-[13px] tracking-[.005em] text-[#99a29c] max-[850px]:gap-1.5 max-[850px]:text-xs [&>strong]:font-bold [&>strong]:text-[#111827]"><Link href="/workspace">Workspace</Link><span>/</span><Link href="/workspace/products">Products</Link><span>/</span><strong>Files</strong></div></WorkspaceTopbar>
    <DigitalFileManager productId={productId}/>
  </div></main>;
}
