import { WorkspaceTopbar } from '@/app/workspace/WorkspaceTopbar';
import CreatorNav from './CreatorNav';
import { workspaceContentClass } from './workspaceStyles';

type LoadingVariant = 'table' | 'metrics' | 'panels' | 'chart' | 'media';

/** Shared loading treatment for both route transitions and in-page data requests. */
export function WorkspaceDataLoading({ label, variant = 'panels', showMediaFolders = true }: { label: string; variant?: LoadingVariant; showMediaFolders?: boolean }) {
  const shimmer = "bg-[linear-gradient(105deg,#f0f3f0_20%,#f8faf8_42%,#f0f3f0_64%)] bg-[length:220%_100%] animate-[workspace-skeleton_1.5s_ease-in-out_infinite] motion-reduce:animate-none motion-reduce:bg-[#f0f3f0]";
  const mediaShimmer = "block rounded-[6px] bg-[linear-gradient(105deg,#eef2ef_20%,#f7f9f7_42%,#eef2ef_64%)] bg-[length:220%_100%] animate-[workspace-skeleton_1.7s_ease-in-out_infinite] motion-reduce:animate-none motion-reduce:bg-[#eef2ef]";
  return (
    <div className={`min-w-0 ${variant === 'media' ? 'm-0 border-0 bg-transparent p-[2px_0_8px]' : ''}`} role="status" aria-busy="true">
      <span className="sr-only">Loading {label}</span>
      <div className={`min-w-0 ${variant === 'media' ? 'w-full' : ''}`} aria-hidden="true">
        {variant === 'metrics' ? <div className="grid grid-cols-2 gap-3 min-[901px]:grid-cols-4 max-[640px]:gap-[9px]">{[0, 1, 2, 3].map((key) => <i key={key} className={`relative h-[136px] overflow-hidden rounded-[14px] border border-[#dfe7e2] before:absolute before:left-[18px] before:right-[18px] before:top-[23px] before:h-[10px] before:w-[36%] before:rounded-[6px] before:bg-[#e5ebe6] before:content-[''] after:absolute after:left-[18px] after:right-[18px] after:top-[55px] after:h-6 after:w-[58%] after:rounded-[6px] after:bg-[#e9efea] after:content-[''] max-[700px]:h-[124px] max-[640px]:h-28 ${shimmer}`}/>)}</div> : null}
        {variant === 'table' ? <div className="overflow-hidden rounded-[var(--workspace-radius)] border border-[var(--workspace-line)] bg-white">{[0, 1, 2, 3, 4, 5].map((key) => <div key={key} className={`relative flex items-center justify-between border-b border-[#edf1ee] pl-[18px] pr-5 ${key === 0 ? 'h-11 bg-[#f7f9f7]' : `h-[58px] max-[640px]:h-[52px] ${shimmer}`}`}><i className={`h-[9px] rounded-[5px] bg-[#e8ede9] ${key === 0 ? 'hidden' : key === 2 ? 'w-[38%]' : key === 3 ? 'w-1/4' : 'w-[30%]'}`}/>{key > 0 && <i className="h-[9px] w-[13%] rounded-[5px] bg-[#e8ede9]"/>}</div>)}</div> : null}
        {variant === 'panels' ? <div className="grid grid-cols-[minmax(0,1.25fr)_minmax(0,.9fr)] gap-[14px] max-[900px]:grid-cols-1 max-[640px]:gap-[9px]"><i className={`relative h-[260px] overflow-hidden rounded-[var(--workspace-radius)] border border-[var(--workspace-line)] before:absolute before:left-[18px] before:right-[18px] before:top-6 before:h-[10px] before:w-[28%] before:rounded-[6px] before:bg-[#e5ebe6] before:content-[''] after:absolute after:left-[18px] after:right-[24%] after:top-14 after:h-3 after:rounded-[6px] after:bg-[#e8eee9] after:content-[''] max-[640px]:h-[190px] ${shimmer}`}/><i className={`relative h-[260px] overflow-hidden rounded-[var(--workspace-radius)] border border-[var(--workspace-line)] before:absolute before:left-[18px] before:right-[18px] before:top-6 before:h-[10px] before:w-[28%] before:rounded-[6px] before:bg-[#e5ebe6] before:content-[''] after:absolute after:left-[18px] after:right-[24%] after:top-14 after:h-3 after:rounded-[6px] after:bg-[#e8eee9] after:content-[''] max-[640px]:h-[190px] ${shimmer}`}/></div> : null}
        {variant === 'chart' ? <div className="grid h-[230px] grid-rows-5 px-0 py-[14px] border border-[var(--workspace-line,#e2e9e4)] rounded-xl bg-[repeating-linear-gradient(to_bottom,#fff_0,#fff_47px,#edf1ee_48px,#fff_49px)]"><i className="border-b border-[#edf1ee]"/><i className="border-b border-[#edf1ee]"/><i className="border-b border-[#edf1ee]"/><i className="border-b border-[#edf1ee]"/><i className="border-b border-[#edf1ee]"/></div> : null}
        {variant === 'media' ? <div className="grid min-w-0 gap-[26px] max-[700px]:gap-[22px]">
          {showMediaFolders && <section className="grid gap-3" aria-hidden="true"><div className="flex h-5 items-center gap-[9px]"><i className={`${mediaShimmer} h-[15px] w-16`}/><i className={`${mediaShimmer} h-[13px] w-[18px]`}/></div><div className="grid grid-cols-[repeat(auto-fill,minmax(210px,1fr))] gap-3 max-[700px]:grid-cols-1">{[0, 1, 2].map((key) => <div className="flex min-h-[72px] min-w-0 items-center gap-3 rounded-xl border border-[#e0e9e3] bg-[var(--ui-color-surface)] px-[14px] py-[13px]" key={key}><i className={`${mediaShimmer} h-[22px] w-6 flex-none`}/><span className="grid min-w-0 flex-1 gap-2"><i className={`${mediaShimmer} h-[13px] w-[42%]`}/><i className={`${mediaShimmer} h-[11px] w-1/4`}/></span></div>)}</div></section>}
          <div className="grid min-w-0 grid-cols-[repeat(auto-fill,minmax(220px,1fr))] gap-x-[22px] gap-y-7 max-[700px]:grid-cols-2 max-[700px]:gap-x-3 max-[700px]:gap-y-5 max-[380px]:grid-cols-1" aria-hidden="true">{[0, 1, 2, 3, 4, 5].map((key) => <div className="grid min-w-0 gap-0" key={key}><i className={`${mediaShimmer} min-h-[190px] w-full rounded-2xl border border-[#e5e9e6] bg-[var(--ui-color-surface)] max-[700px]:min-h-[150px] max-[700px]:rounded-[13px] max-[380px]:min-h-[190px]`}/><b className={`${mediaShimmer} mt-3 h-[15px] w-[62%]`}/><span className="mt-2 grid min-w-0 flex-1 gap-[6px]"><i className={`${mediaShimmer} h-[11px] w-3/4`}/><i className={`${mediaShimmer} h-[11px] w-[42%]`}/></span></div>)}</div>
        </div> : null}
      </div>
    </div>
  );
}

/** Stable dashboard shell shown while a workspace route is being loaded. */
export default function WorkspaceLoading() {
  return (
    <main className="creator-dashboard workspace-route-loading grid min-h-dvh min-w-0 grid-cols-[270px_minmax(0,1fr)] bg-[#f7f8f6] font-[var(--font-manrope)] text-[#111827] has-[.is-collapsed]:grid-cols-[76px_minmax(0,1fr)] max-[1023px]:block max-[1023px]:min-h-dvh max-[1023px]:overflow-x-clip" aria-busy="true">
      <CreatorNav/>
      <div className="creator-dashboard__main min-w-0 bg-white max-[1023px]:w-full">
        <WorkspaceTopbar><div className="creator-breadcrumb flex min-w-0 max-w-full flex-wrap items-center gap-[11px] text-[13px] tracking-[.005em] text-[#99a29c] max-[850px]:gap-1.5 max-[850px]:text-xs max-[850px]:[&>strong]:min-w-0 max-[850px]:[&>strong]:[overflow-wrap:anywhere] [&>strong]:font-bold [&>strong]:text-[#111827]"><span>Workspace</span><span aria-hidden="true">/</span><span className="sr-only">Loading page</span><i className="block h-2.5 w-[68px] rounded-[5px] bg-[#e9eeea]" aria-hidden="true"/></div></WorkspaceTopbar>
        <section className={`${workspaceContentClass} creator-dashboard__body grid gap-[14px]`} aria-label="Loading workspace content">
          <span className="sr-only" role="status">Loading workspace page</span>
          <div className="grid w-full max-w-[460px] gap-2 pb-0.5" aria-hidden="true"><i className="h-[30px] w-[38%] rounded-lg bg-[#e9eeea]"/><i className="h-3 w-[76%] rounded-md bg-[#e9eeea]"/></div>
          <div className="w-full"><WorkspaceDataLoading label="workspace content" variant="metrics"/></div>
          <div className="w-full"><WorkspaceDataLoading label="workspace sections" variant="panels"/></div>
        </section>
      </div>
    </main>
  );
}
