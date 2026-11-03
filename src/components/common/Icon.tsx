interface IconProps {
  /** Font Awesome classes, e.g. "fa-solid fa-truck" */
  name: string;
  className?: string;
}

export default function Icon({ name, className = "" }: IconProps) {
  return <i className={`${name} ${className}`.trim()} aria-hidden="true" />;
}
