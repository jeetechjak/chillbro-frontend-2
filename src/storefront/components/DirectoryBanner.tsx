import Icon from "../../components/common/Icon";

type DirectoryBannerProps = {
  title: string;
  subtitle: string;
  icon: string;
};

export default function DirectoryBanner({ title, subtitle, icon }: DirectoryBannerProps) {
  return <section className="directory-banner"><span className="directory-banner__shade" /><span className="directory-banner__content"><span className="directory-banner__icon"><Icon name={icon} /></span><span><b>{title}</b><small>{subtitle}</small></span></span></section>;
}
