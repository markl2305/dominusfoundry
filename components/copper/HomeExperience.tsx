'use client'

import { useEffect, useRef, useState, type CSSProperties, type MouseEvent } from 'react'
import { installStory } from './HomeMotion'

function Icon({ name }: { name: string }) {
  return <svg aria-hidden="true"><use href={'#' + name} /></svg>
}

function dismissBackdrop({ currentTarget: dialog, target, clientX, clientY }: MouseEvent<HTMLDialogElement>) {
  if (target !== dialog) return
  const rect = dialog.getBoundingClientRect()
  if (clientX < rect.left || clientX > rect.right || clientY < rect.top || clientY > rect.bottom) dialog.close()
}

const chapters = [
  {
    kicker: 'Managed private AI', heading: 'Own your', highlight: 'intelligence.',
    lead: <>Dominus Foundry builds and operates <strong>Sabina</strong>, private AI that learns your business, remembers what matters, and works within your rules.</>,
    link: '#sabina', action: 'Explore Sabina', artwork: 'ring', shape: '',
  },
  {
    kicker: 'Company memory', heading: 'Memory', highlight: 'that lasts.',
    lead: 'A correction today can guide the next proposal. Your company’s knowledge stays separate from the model, so it can carry forward as models change.',
    link: '#sabina', action: 'See an example', artwork: 'memory', shape: 'waves',
  },
  {
    kicker: 'Company control', heading: 'You set', highlight: 'the limits.',
    lead: 'Let Sabina read a proposal and draft a reply. Keep the final send in your hands. You decide what she can see and when she needs approval.',
    link: '#technology', action: 'How it works', artwork: 'control', shape: 'block',
  },
]

const story = [
  ['“Is Morgan’s proposal ready to send?”', 'On Monday, Alex promised a new proposal by Friday at 4 PM.', 'ring'],
  ['A new request.', 'Wednesday’s email from Morgan asks for weekend support.', 'memory'],
  ['A missed detail.', 'Sabina checks Thursday’s draft. The proposal still promises support on weekdays only.', 'memory'],
  ['A draft for Alex.', '“Can you confirm weekend coverage and update Morgan’s proposal before Friday at 4 PM?”', 'control'],
  ['The decision stays with you.', 'Sabina prepares the note. Your rules require approval before she sends it.', 'ring'],
]

export function HomeChapters() {
  const root = useRef<HTMLElement>(null)
  const controls = useRef<ReturnType<typeof installStory>>(null)
  const [scene, setScene] = useState(0)
  const [part, setPart] = useState(0)
  const [player, setPlayer] = useState('Play')
  const [motion, setMotion] = useState('')
  const [title, detail, image] = story[part]

  useEffect(() => {
    controls.current = installStory(root.current!.closest('main')!, { setScene, setPart, setPlayer, setMotion })
    return () => {
      controls.current?.dispose()
      controls.current = null
    }
  }, [])

  return (
    <>
      <section ref={root} id="chapters" aria-label="Managed private AI" aria-roledescription="carousel">
        <div className="stage opening">
          <div className="scene wrap">
            <div className="visual" aria-hidden="true">
              <div className="live">
                {chapters.map(({ artwork, shape }, i) => (
                  <div className={['art', shape, scene === i && 'show'].filter(Boolean).join(' ')} key={artwork}>
                    <img src={'/copper/' + artwork + '.webp'} alt="" />
                  </div>
                ))}
              </div>
            </div>
            <div className="heroText" aria-live="polite">
              {chapters.map(({ kicker, heading, highlight, lead, link, action }, i) => {
                const Heading = i === 0 ? 'h1' : 'h2'
                const active = i === scene
                return (
                  <div className={active ? 'slide show' : 'slide'} aria-hidden={!active} key={kicker}>
                    <div className="kicker">{kicker}</div>
                    <Heading className="display"><span>{heading}</span>{' '}<span className="copper">{highlight}</span></Heading>
                    <p className="lead">{lead}</p>
                    <div className="ctas">
                      <a className="pill" href={link} tabIndex={active ? 0 : -1}>{action} <Icon name="right" /></a>
                      <button className="playlink watch" tabIndex={active ? 0 : -1} onClick={() => controls.current?.watch()}>
                        <span className="play"><Icon name="play" /></span>See Sabina work
                      </button>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
          <canvas id="dust" aria-hidden="true" />
          <div className="stagefoot wrap">
            <button className="scrollhint" onClick={() => controls.current?.advance()}>
              <Icon name="scroll" /><span>{scene === 2 ? 'Explore Sabina' : 'Scroll to explore'}</span>
            </button>
            <div className="pager">
              <div className="steps" aria-hidden="true">
                <span id="num">0{scene + 1}</span>
                <i className="track" style={{ '--pos': (scene + 1) / 3 } as CSSProperties} />
                <span className="total">03</span>
              </div>
              <button className="round flow" hidden={!motion} aria-label={motion} title={motion} onClick={() => controls.current?.toggleMotion()}>
                <Icon name={motion === 'Resume copper animation' ? 'play' : 'pause'} />
              </button>
              <button className="round prev" aria-label="Previous scene" onClick={() => controls.current?.step(-1)}><Icon name="prev" /></button>
              <button className="round next" aria-label="Next scene" onClick={() => controls.current?.step(1)}><Icon name="next" /></button>
            </div>
          </div>
        </div>
      </section>
      <dialog id="film" aria-labelledby="filmtitle" onClick={dismissBackdrop} onClose={() => controls.current?.closeFilm()}>
        <div className="dialogtop">
          <span id="filmtitle">Sabina &nbsp; / &nbsp; Illustrative example</span>
          <button className="round dismiss" aria-label="Close story" onClick={event => event.currentTarget.closest('dialog')?.close()}><Icon name="close" /></button>
        </div>
        <div className="frame">
          <div className="filmphoto" aria-hidden="true" style={{ backgroundImage: 'url(/copper/' + image + '.webp)' }} />
          <div className="filmwriting" aria-live="polite"><h3>{title}</h3><p>{detail}</p></div>
        </div>
        <div className="playerbar">
          <button aria-label={player} id="toggle" onClick={() => controls.current?.toggleFilm()}><Icon name={player === 'Pause' ? 'pause' : 'play'} /></button>
          <input type="range" aria-label="Story timeline in seconds" min="0" step="0.1" max="30" defaultValue="0" onInput={e => controls.current?.seek(e.currentTarget.valueAsNumber)} />
          <span id="time">0:00 / 0:30</span>
          <button aria-label="Previous part" id="rewind" onClick={() => controls.current?.seek((part - 1) * 6)}><Icon name="prev" /></button>
          <button aria-label="Next part" id="skip" onClick={() => controls.current?.seek((part + 1) * 6)}><Icon name="next" /></button>
        </div>
      </dialog>
    </>
  )
}

const example = [
  {
    label: 'The question',
    question: 'Is Morgan’s proposal ready to send?',
    answer: <>I’d hold it. Morgan asked for <mark>weekend support</mark> on Wednesday. Thursday’s draft still lists weekdays only.</>,
    evidence: 'Alex promised the revision by Friday at 4 PM.',
  },
  {
    label: 'The evidence',
    question: 'Where did you find the mismatch?',
    answer: <>Morgan’s reply asks for weekends. The support hours in <mark>proposal v3</mark> end on Friday.</>,
    evidence: 'I found no later version in the records you shared.',
  },
  {
    label: 'The draft',
    question: 'Draft a note for Alex.',
    answer: 'Alex, Morgan asked for weekend support. Can you confirm coverage and update the proposal before Friday at 4 PM?',
    evidence: 'Draft saved for your review. Nothing has been sent.',
  },
]

export function HomeExample() {
  const [view, setView] = useState(0)
  const dialog = useRef<HTMLDialogElement>(null)
  const body = useRef<HTMLDivElement>(null)
  const { question, answer, evidence } = example[view]
  function select(i: number) {
    setView(i)
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
      body.current?.animate([{ opacity: 0.2, transform: 'translateY(5px)' }, { opacity: 1, transform: 'none' }], 340)
    }
  }
  return (
    <div className="demo appear">
      <div className="demoHead"><b><i className="orb" /> Sabina</b><span>Illustrative example</span></div>
      <div className="demoBody" aria-live="polite" aria-atomic="true" ref={body}>
        <p className="question">{question}</p>
        <p className="answer">{answer}</p>
        <p className="evidence">{evidence}</p>
        <button className="source" onClick={() => dialog.current?.showModal()}><Icon name="docs" /> View 3 sources <Icon name="right" /></button>
      </div>
      <div className="demoFoot" role="group" aria-label="Explore the example">
        {example.map(({ label }, i) => <button key={label} aria-pressed={i === view} onClick={() => select(i)}>{label}</button>)}
      </div>
      <dialog id="example-sources" ref={dialog} aria-labelledby="source-title" onClick={dismissBackdrop}>
        <div className="dialogtop">
          <span>Illustrative example</span>
          <button className="round dismiss" aria-label="Close" onClick={() => dialog.current?.close()}><Icon name="close" /></button>
        </div>
        <div className="sheet">
          <h3 id="source-title">Source records</h3>
          <article><small>Monday · Alex’s email</small><p>“I’ll send the revised proposal by Friday at 4 PM.”</p></article>
          <article><small>Wednesday · Morgan’s reply</small><p>“Can you include weekend support in that revision?”</p></article>
          <article><small>Thursday · Proposal v3</small><p>“Support hours are Monday to Friday, 9 AM to 5 PM.”</p></article>
        </div>
      </dialog>
    </div>
  )
}
