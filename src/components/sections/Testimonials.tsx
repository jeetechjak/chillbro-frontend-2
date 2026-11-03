import SectionHeading from "../common/SectionHeading";

export default function Testimonials() {
  return (
    <div>
      <SectionHeading title="What Our Customers Say" />
      <div className="testimonial">
        <div className="avatar" aria-hidden="true">
          JR
        </div>
        <div>
          <div className="stars" aria-label="5 out of 5 stars">
            ★★★★★
          </div>
          <p>“Super fast delivery and excellent packaging. Got my order in 35 mins. Highly recommend!”</p>
          <small>
            <strong>Jason R.</strong> &nbsp;&nbsp; Verified Customer
          </small>
        </div>
      </div>
      <div className="dots" aria-hidden="true">
        • • • •
      </div>
    </div>
  );
}
