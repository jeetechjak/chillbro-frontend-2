import Icon from "../common/Icon";

const rewardPerks = ["Earn points on every order", "Exclusive member offers", "Early access to sales"];

/** Promo column shown beside the category grid. */
export default function Sidebar() {
  return (
    <aside className="promo-column">
      <div className="side-promo rewards">
        <h4>Member Rewards</h4>
        <p>Drink more. Get more.</p>
        <ul>
          {rewardPerks.map((perk) => (
            <li key={perk}>
              <Icon name="fa-solid fa-award" />
              {perk}
            </li>
          ))}
        </ul>
        <a href="#" className="btn btn-gold">
          Join Now <Icon name="fa-solid fa-arrow-right" className="ms-1" />
        </a>
      </div>

      <div className="side-promo tonight">
        <h4>Delivered Tonight</h4>
        <p>
          <Icon name="fa-solid fa-truck" className="me-2" />
          30–45 minutes
          <br />
          <span className="ms-4">To Sydney &amp; nearby areas</span>
        </p>
        <a href="#" className="btn btn-light">
          Order Now <Icon name="fa-solid fa-arrow-right" className="ms-1" />
        </a>
      </div>

      <div className="side-promo pairings">
        <h4>Perfect Pairings</h4>
        <p>
          Find the perfect drink
          <br />
          for every occasion
        </p>
        <a href="#" className="btn btn-gold">
          Explore Now <Icon name="fa-solid fa-arrow-right" className="ms-1" />
        </a>
      </div>
    </aside>
  );
}
