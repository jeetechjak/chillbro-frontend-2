import { Link } from 'react-router-dom';
import Icon from '../../components/common/Icon';

const faqs = [
  ['How can I track my order?', 'Use the Track Order link to review the latest order status, delivery progress and order details.'],
  ['What are the delivery times?', 'Most Sydney deliveries arrive within 30–45 minutes after the vendor accepts the order. Delivery time can vary by distance and availability.'],
  ['Do I need to verify my age?', 'Yes. Customers must be 18 or older and complete age verification before placing an alcohol order.'],
  ['Can I change my delivery address?', 'You can select a saved address or enter a new delivery address during checkout before payment is completed.'],
  ['How do I contact support about an order?', 'Open Help & Support or create a support ticket from your account. Include your order number so our team can assist quickly.'],
];

export default function HelpSupportPage() {
  return <main className="store-page help-support-page">
    <div className="store-heading help-support-heading"><div><span className="eyebrow">Customer care</span><h1>Help &amp; Support</h1><p>Find answers, track an order or contact the ChillBro support team.</p></div><span className="help-support-heading__icon"><Icon name="fa-solid fa-headset" /></span></div>
    <section className="help-support-hero"><div><span className="eyebrow">We are here to help</span><h2>Need assistance with your order?</h2><p>Lorem ipsum dolor sit amet, consectetur adipiscing elit. Our support team is available to help with orders, delivery, payments and account questions.</p><div className="help-support-actions"><Link className="btn btn-wine" to="/store/orders"><Icon name="fa-solid fa-location-dot" /> Track Order</Link><Link className="btn btn-light" to="/store/support"><Icon name="fa-solid fa-ticket" /> Open Support Centre</Link></div></div><Icon name="fa-solid fa-circle-question" /></section>
    <section className="help-support-contact-grid" aria-label="Contact information">
      <article className="help-support-contact-card"><span><Icon name="fa-solid fa-envelope" /></span><div><h2>Email Support</h2><p>Send us your question and our team will respond as soon as possible.</p><a href="mailto:support@chillbro.com.au">support@chillbro.com.au</a></div></article>
      <article className="help-support-contact-card"><span><Icon name="fa-solid fa-phone" /></span><div><h2>Phone Support</h2><p>For urgent delivery assistance, contact our customer care team.</p><a href="tel:+611800123456">1800 123 456</a><small>Daily, 9:00 am – 9:00 pm AEST</small></div></article>
    </section>
    <section className="help-support-content-grid"><div className="help-support-faq"><header><span className="support-form__icon"><Icon name="fa-solid fa-circle-question" /></span><div><h2>Frequently Asked Questions</h2><p>Quick answers to common questions.</p></div></header>{faqs.map(([question, answer]) => <details key={question}><summary>{question}<Icon name="fa-solid fa-chevron-down" /></summary><p>{answer}</p></details>)}</div><aside className="help-support-info"><h2>Helpful information</h2><p>Lorem ipsum dolor sit amet, consectetur adipiscing elit. Integer vitae lectus vel neque volutpat placerat. Curabitur euismod, sapien at consequat feugiat, erat justo efficitur nunc, vitae tincidunt nibh libero sed arcu.</p><ul><li><Icon name="fa-solid fa-check" /> Keep your order number available</li><li><Icon name="fa-solid fa-check" /> Confirm your delivery address</li><li><Icon name="fa-solid fa-check" /> Never share your password or payment details</li></ul><Link className="store-link" to="/store/account">View your account <Icon name="fa-solid fa-arrow-right" /></Link></aside></section>
  </main>;
}
