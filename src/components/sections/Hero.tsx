import Icon from "../common/Icon";

export default function Hero() {
  return (
    <section className="hero" aria-label="Weekend drinks promotion">
      <div className="hero-content">
        <div className="eyebrow">Australia's trusted liquor delivery</div>
        <h1>Enjoy Your Weekend</h1>
        <h2>With Australia’s Favourite Drinks</h2>
        <p>Premium selection. Fast delivery. Great times.</p>
        <a className="btn btn-gold" href="#">
          Shop Whisky <Icon name="fa-solid fa-arrow-right" className="ms-1" />
        </a>
        <a className="btn btn-outline-light" href="#">
          Shop Wine <Icon name="fa-solid fa-arrow-right" className="ms-1" />
        </a>
      </div>
      <div className="save-badge">
        <small>SAVE UP TO</small>
        <strong>20%</strong>
        <span>
          ON SELECTED
          <br />
          BRANDS
        </span>
      </div>
    </section>
  );
}
