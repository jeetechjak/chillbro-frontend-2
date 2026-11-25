export default function LoadingState({ label = 'Loading...' }: { label?: string }) { return <div className="store-state" role="status"><i className="fa-solid fa-spinner fa-spin" /> {label}</div>; }
