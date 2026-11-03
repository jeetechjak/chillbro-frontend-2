import { occasions } from "../../data/occasions";
import SectionHeading from "../common/SectionHeading";

export default function Occasions() {
  return (
    <div>
      <SectionHeading title="Shop by Occasion" />
      <div className="occasion-grid">
        {occasions.map((occasion) => (
          <a
            className="occasion"
            href="#"
            key={occasion.name}
            style={{ backgroundImage: `url('${occasion.image}')` }}
          >
            <span>{occasion.name}</span>
          </a>
        ))}
      </div>
    </div>
  );
}
