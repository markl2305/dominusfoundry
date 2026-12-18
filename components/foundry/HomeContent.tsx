import type { CSSProperties } from 'react'
import { claim } from '@/app/pitch/claims'
import { HomeChapters, HomeExample } from '@/components/copper/HomeExperience'

const products = [
  {
    name: 'Sabina',
    copy: 'Sabina runs on a core model trained and operated by Foundry. Your team teaches her how to read the records you approve and what a useful answer looks like.',
    link: '/sabina',
    label: 'About Sabina',
  },
  {
    name: 'Forge',
    copy: 'Forge is Sabina’s work memory. It lets her understand your jobs alongside the systems you already use and gives you a workspace if you don’t have one.',
    link: '/technology',
    label: 'Explore Forge',
  },
  {
    name: 'DominusOS',
    copy: 'DominusOS applies the permissions your business sets. You can require approval for an action, review its history, or withdraw permission for future work.',
    link: 'https://dominusos.ai/',
    label: 'Explore DominusOS',
  },
  {
    name: 'Hyperion',
    copy: 'A separate tool for the trades. Hyperion uses an iPad LiDAR scan of a site to prepare roof geometry, a materials list, and a proposal in Forge.',
    link: '/technology',
    label: 'Explore the technology',
  },
]

function Arrow() {
  return <svg aria-hidden="true"><use href="#up" /></svg>
}

export default function HomeContent() {
  // One source for measured results on the homepage and in the investor case.
  const figures = claim('mail-overnight').figures!
  return (
    <main id="top">
      <HomeChapters />
      <section className="paper section" id="sabina">
        <div className="wrap" id="how">
          <div className="exampleIntro appear">
            <div className="kicker">Sabina in practice</div>
            <h2>One question.<br /><em>Three records.</em></h2>
            <p className="intro">A client changes the scope. The proposal still says the same thing. Ask Sabina if it’s ready to send and see how she connects the two.</p>
            <a className="textlink out" href="https://withsabina.ai/examples">More examples <Arrow /></a>
          </div>
          <HomeExample />
        </div>
        <div className="wrap">
          <div className="proof appear">
            <div><b>{figures.emails}</b><span>Foundry emails reviewed</span></div>
            <div><b>{figures.conversations}</b><span>Conversations flagged for review</span></div>
            <div><b>{figures.commitments}</b><span>Commitments with no recorded close</span></div>
            <p>In October 2026 we looked through our own email for promises that might need follow-up. Some may have been resolved outside the inbox. <a href="/pitch">Read the investor case</a></p>
          </div>
        </div>
      </section>
      <section className="section" id="technology">
        <div className="wrap">
          <div className="techArt" aria-hidden="true"><canvas id="wire" /></div>
          <div className="appear" id="builds">
            <div className="kicker">The technology</div>
            <h2>We run the AI.<br /><span className="copper">You direct it.</span></h2>
            <p className="intro" id="authority">Your team knows the business. We take care of the models, memory, and controls behind Sabina.</p>
            <div className="folds">
              {products.map(({ name, copy, link, label }, i) => (
                <details open={i === 0} key={name}>
                  <summary>{name}</summary>
                  <p>{copy}</p>
                  <a className="textlink out" href={link}>{label} <Arrow /></a>
                </details>
              ))}
            </div>
            <p className="intro" id="carries">
              Your company’s knowledge stays under your control. Any use of derived information beyond your service requires a separate, specific agreement.{' '}
              <a style={{ color: '#ffbd8c', textDecoration: 'underline' }} href="https://withsabina.ai/trust">How we handle company data</a>
            </p>
          </div>
        </div>
      </section>
      <section className="paper section" id="company">
        <div className="family wrap" id="people">
          <figure className="appear">
            <img src="/copper/founders-hdr.webp" alt="Bri and Mark Lord" loading="lazy" />
            <figcaption><span>Bri &amp; Mark Lord</span><span>Albuquerque, New Mexico</span></figcaption>
          </figure>
          <div className="appear">
            <div className="kicker">Our company</div>
            <h2>Built by a family<br /><em>in business.</em></h2>
            <p className="intro">We’re Mark and Bri Lord. Running our own businesses taught us how much of a company lives in someone’s head. We built Dominus Foundry so the next person picking up the work can know what happened, too.</p>
            <a className="textlink out" href="/company">Our story <Arrow /></a>
          </div>
        </div>
      </section>
      <section className="end">
        <div className="endart" aria-hidden="true" style={{ '--memory': 'url(/copper/memory.webp)' } as CSSProperties} />
        <div className="wrap appear">
          <h2>Start with <span className="copper">your business.</span></h2>
          <p className="intro">The Sabina beta starts with accounting firms and property managers. Take three minutes to explore the fit for your company.</p>
          <p style={{ margin: '0 0 26px', fontSize: 18, fontWeight: 510 }}>$500/month for 60 days</p>
          <a className="pill out" href="https://withsabina.ai/evaluate">See how Sabina might fit for you <Arrow /></a>
        </div>
      </section>
    </main>
  )
}
