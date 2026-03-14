import CompanyInfo from '../components/CompanyInfo';

export default function AboutPage() {
  return (
    <section id="about">
      <div className="section-inner">
        <div className="section-label">Хто ми</div>
        <h2 className="section-title">ПРО <span>НАС</span></h2>
        <div className="divider"></div>
        <CompanyInfo />
      </div>
    </section>
  );
}
