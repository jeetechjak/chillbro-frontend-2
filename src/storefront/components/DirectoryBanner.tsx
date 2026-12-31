import Icon from "../../components/common/Icon";

type DirectoryBannerProps = {
  title: string;
  subtitle: string;
  icon: string;
  distanceInfo?: string;
};

export default function DirectoryBanner({ title, subtitle, icon, distanceInfo }: DirectoryBannerProps) {
  return <section className="directory-banner"><span className="directory-banner__shade" /><span className="directory-banner__content"><span className="directory-banner__icon"><Icon name={icon} /></span><span className="directory-banner__copy"><b>{title}</b><small>{subtitle}</small></span>{distanceInfo && <span className="directory-banner__distance"><Icon name="fa-solid fa-location-dot" /><span>{distanceInfo}</span></span>}</span></section>;
}
