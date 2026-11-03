import { useState } from "react";
import type { FormEvent } from "react";

export default function Newsletter() {
  const [email, setEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubscribed(true);
    setEmail("");
  };

  return (
    <section className="newsletter">
      <div className="newsletter-copy">
        <h3>Get $10 Off Your First Order</h3>
        <p>Subscribe for exclusive offers, new arrivals and more.</p>
      </div>
      <form className="subscribe" onSubmit={handleSubmit}>
        <input
          type="email"
          placeholder="Enter your email address"
          aria-label="Email address"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          required
        />
        <button type="submit">Subscribe</button>
      </form>
      {subscribed && (
        <p className="subscribe-status" role="status">
          Thanks for subscribing!
        </p>
      )}
    </section>
  );
}
