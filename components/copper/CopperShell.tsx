'use client'

import { useEffect, useRef, useState, type ReactNode } from 'react'
import { activeFor } from '../site/nav-links'
import { Symbols } from './Symbols'
import './shell.css'
import '@/app/pitch/pitch.css'
import '@/app/styles/pages/pitch.css'
import './interior.css'
import './details.css'
import './integration.css'

const nav = [
  ['sabina', 'Sabina'], ['technology', 'Technology'], ['company', 'Company'],
  ['blog', 'Insights'], ['pitch', 'Investors'],
]

function Icon({ name }: { name: string }) {
  return <svg aria-hidden="true"><use href={'#' + name} /></svg>
}

function Brand() {
  return <a className="brand" href="/"><Icon name="mark" />Dominus Foundry</a>
}

function Footer({ home }: { home: boolean }) {
  return <footer><div className="wrap">
    <div className="footerTop">
      <div><Brand /><p>Managed private AI for businesses.<br />Built and held by the Lord family.</p></div>
      <div><b>Explore</b>
        <a href="/pricing">Pricing</a><a href="/sabina">Sabina</a><a href="/technology">Technology</a>
        <a href="/governance">Governance</a><a href="/systems">Systems</a><a href="/mentis">Mentis</a>
        <a href="/learn">Guides</a><a href="https://managedprivateai.com/">Managed Private AI</a>
      </div>
      <div><b>Foundry</b><a href="/company">Company</a><a href="/company#leadership">Leadership</a>
        <a href="/blog">Insights</a><a href="/pitch">Investors</a><a href="/press">Press</a>
        <a href="/about">About</a><a href="/careers">Careers</a>
      </div>
      <div><b>Contact</b><a href="mailto:foundry@dominusfoundry.com">foundry@dominusfoundry.com</a>
        <a href="tel:+15055201433">+1 505 520 1433</a><a href="/company#contact">Albuquerque, NM</a>
        <a href="/start">Start a conversation</a><a href="/sms-terms">SMS terms</a>
      </div>
    </div>
    <div className="footerEnd">
      <span><img src="/copper/crest-full.png" alt="" loading="lazy" />© {new Date().getFullYear()} Dominus Foundry LLC</span>
      <a href="/privacy">Privacy</a>
      <a href="/privacy#analytics-choice" data-consent-open="">Your privacy choices</a>
      <a href={home?'#top':'#copper-top'}>Back to top <Icon name="scroll" /></a>
    </div>
    <div className="endorsement">
      <a href="https://www.nvidia.com/en-us/startups/" rel="noopener"><img src="/brand/nvidia-inception-program-badge.svg" alt="Dominus Foundry is a member of NVIDIA Inception" width="186" height="80" loading="lazy" /></a>
      <small>© 2026 NVIDIA, the NVIDIA logo, and NVIDIA Inception are trademarks and/or registered trademarks of NVIDIA Corporation in the U.S. and other countries.</small>
      <span>Dominus Foundry · Fide et Familia</span>
    </div>
  </div></footer>
}

export default function CopperShell({ pathname, children }: {pathname: string; children: ReactNode}) {
  const home = pathname === '/'
  const pitch = pathname === '/pitch'
  const [open, setOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const head = useRef<HTMLElement>(null)
  const menu = useRef<HTMLButtonElement>(null)
  const panel = useRef<HTMLDialogElement>(null)
  const stripe = useRef<HTMLDivElement>(null)
  const selected = activeFor(pathname)

  useEffect(() => {
    const onScroll = () => {
      setScrolled(scrollY > 18)
      stripe.current?.style.setProperty('--progress', String(Math.min(1,scrollY / Math.max(1,document.documentElement.scrollHeight-innerHeight))))
    }
    onScroll()
    window.addEventListener('scroll', onScroll, {passive:true})
    return () => window.removeEventListener('scroll', onScroll)
  },[pathname])

  useEffect(() => {
    const show = (e: MouseEvent) => {
      const target = e.target
      if (!(target instanceof Element)) return
      if (target.closest('.copper button.contact')) {
        setOpen(false)
        panel.current?.showModal()
      }
      if (target.closest('a') || !head.current?.contains(target)) setOpen(false)
    }
    const key = (e: KeyboardEvent) => {
      if (open && e.key === 'Escape') { setOpen(false); menu.current?.focus() }
    }
    document.addEventListener('click',show)
    document.addEventListener('keydown',key)
    return () => {
      document.removeEventListener('click',show)
      document.removeEventListener('keydown',key)
    }
  }, [open])

  return <div id="copper-top" className={home ? 'copper home' : 'copper inside'}>
    <Symbols />
    <a className="skip" href={home?'#sabina':'#main'}>{home?'Skip the introduction':'Skip to content'}</a>
    <header ref={head} className={(open?'menu ':'')+(scrolled?'scrolled':'')} onBlur={e=>{
      if (e.relatedTarget && !e.currentTarget.contains(e.relatedTarget)) setOpen(false)
    }}>
      <div className="bar wrap">
        <Brand />
        <nav aria-label="Main" id="nav">
          {nav.map(([id,label]) => <a key={id} href={'/'+id}
            className={selected===id?'selected':undefined} aria-current={selected===id?'page':undefined}>
            {label}{id==='pitch' && <Icon name="up" />}
          </a>)}
          <a className="compact-contact" href="/start">Get in touch</a>
        </nav>
        <div className="tools">
          <button className="pill line contact" aria-haspopup="dialog">Get in touch <Icon name="up" /></button>
          <button className="burger" ref={menu} aria-expanded={open} aria-controls="nav" aria-label="Menu"
            onClick={()=>{setOpen(v=>!v); if(!open)requestAnimationFrame(()=>head.current?.querySelector<HTMLAnchorElement>('#nav a')?.focus())}}><i/><i/></button>
        </div>
      </div>
    </header>
    {!home && <div className="read-progress" ref={stripe} aria-hidden="true" />}
    {home || pitch ? children :
      <main id="main" className={'editorial page-'+pathname.slice(1).replaceAll('/','-')}>
        {children}
      </main>}
    <Footer home={home} />
    <dialog id="panel" aria-labelledby="paneltitle" ref={panel} onClick={e=>{
      if(e.target !== e.currentTarget) return
      const r=e.currentTarget.getBoundingClientRect()
      if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom) e.currentTarget.close()
    }}>
      <div className="dialogtop">
        <span id="paneltitle">Dominus Foundry</span>
        <button className="round dismiss" aria-label="Close" onClick={()=>panel.current?.close()}><Icon name="close" /></button>
      </div>
      <div className="sheet"><h3>Get in touch.</h3>
        <article><small>Email the team</small><a className="textlink out" href="mailto:foundry@dominusfoundry.com">foundry@dominusfoundry.com <Icon name="up" /></a></article>
        <article><small>Call the office</small><a className="textlink out" href="tel:+15055201433">+1 505 520 1433 <Icon name="up" /></a></article>
        <article><a className="textlink" href="/start">Start a conversation <Icon name="right" /></a></article>
        <a className="pill out" href="https://withsabina.ai/evaluate">See how Sabina might fit for you <Icon name="up" /></a>
      </div>
    </dialog>
  </div>
}
