import Icon from "./Icon";

interface SectionHeadingProps {
  title: string;
  href?: string;
}

export default function SectionHeading({ title, href = "#" }: SectionHeadingProps) {
  return (
    <div className="section-heading">
      <h3>{title}</h3>
      <a className="view-all" href={href}>
        View All <Icon name="fa-solid fa-arrow-right" className="ms-1" />
      </a>
    </div>
  );
}
