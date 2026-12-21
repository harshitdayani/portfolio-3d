import { useState } from 'react'
import { CAREER_STAGES, CERTIFICATIONS, PROFILE, PROJECTS, SKILLS } from '../careerData.js'

const { links } = PROFILE
const outside = { target: '_blank', rel: 'noopener' }
const Tags = ({ items }) => <ul className="flex flex-wrap gap-1.5">{items.map((t) => <li key={t} className="chip">{t}</li>)}</ul>

export function StageCard({ stage }) {
  return (
    <article className="p-5 sm:p-7">
      <p className="font-mono text-[13px] text-champagne">{stage.period}</p>
      <h2 className="mt-1.5 font-display text-2xl font-bold tracking-tight text-alabaster sm:text-[34px] sm:leading-[1.1]">{stage.company}</h2>
      <p className="mt-1.5 font-display text-base font-medium text-copper sm:text-lg">{stage.role}</p>
      <p className="mt-1 text-sm">{stage.domain}. {stage.location}.</p>
      {stage.metrics.length > 0 && (
        <dl className="mt-4 flex flex-wrap gap-x-6 gap-y-3 border-t border-copper/25 pt-4">
          {stage.metrics.map(({ value, label }) => (
            <div key={label} className="flex max-w-32 flex-col-reverse justify-end">
              <dt className="text-xs leading-snug">{label}</dt>
              <dd className="font-display text-2xl font-bold text-champagne">{value}</dd>
            </div>
          ))}
        </dl>
      )}
      <ul className="mt-4 space-y-2 text-[15px] leading-relaxed">
        {stage.highlights.map((h) => <li key={h} className="flex gap-3"><span aria-hidden="true" className="mt-[9px] size-1.5 shrink-0 rounded-full bg-copper" />{h}</li>)}
      </ul>
      {stage.techStack.length > 0 && <div className="mt-5"><Tags items={stage.techStack} /></div>}
    </article>
  )
}

const TABS = ['Skills', 'Projects', 'Certificates']

export function HubCard({ stage, all = false }) {
  const [tab, setTab] = useState(TABS[0])
  const show = (name) => all || tab === name
  return (
    <article className="p-5 sm:p-7">
      <p className="font-mono text-[13px] text-champagne">{stage.period}, {stage.domain}</p>
      <h2 className="mt-1.5 font-display text-2xl font-bold tracking-tight text-alabaster sm:text-[34px] sm:leading-[1.1]">{PROFILE.title}</h2>
      <p className="mt-2 text-sm">{PROFILE.location}. {PROFILE.availability}</p>
      <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-3">
        <a href={links.hire} className="rounded-xl bg-gradient-to-r from-copper to-amber px-7 py-3.5 font-display text-lg font-bold text-obsidian shadow-[0_0_34px_rgba(224,109,59,.55)] transition hover:-translate-y-0.5 hover:shadow-[0_0_52px_rgba(245,158,11,.75)]">Hire me</a>
        {[['Email', links.email], ['LinkedIn', links.linkedin], ['GitHub', links.github], ['Resume', links.resume]].map(([name, href]) => (
          <a key={name} href={href} {...(name === 'Email' ? {} : outside)} {...(name === 'Resume' ? { download: '' } : {})} className="py-1 text-[15px] font-medium text-alabaster underline decoration-copper decoration-2 underline-offset-[6px] transition hover:text-champagne">{name}</a>
        ))}
      </div>
      {!all && (
        <div className="mt-6 flex gap-1 border-b border-copper/25" role="group" aria-label="Choose what to show">
          {TABS.map((name) => (
            <button key={name} aria-pressed={tab === name} onClick={() => setTab(name)}
              className={`-mb-px border-b-2 px-3 py-2 font-display text-[15px] font-medium transition ${tab === name ? 'border-copper text-alabaster' : 'border-transparent hover:text-alabaster'}`}>{name}</button>
          ))}
        </div>
      )}
      {show('Skills') && (
        <dl className="mt-4 space-y-3">
          {SKILLS.map(({ group, items }) => (
            <div key={group}><dt className="mb-1.5 text-sm font-medium text-alabaster">{group}</dt><dd><Tags items={items} /></dd></div>
          ))}
        </dl>
      )}
      {show('Projects') && (
        <ul className="mt-4 space-y-5">
          {PROJECTS.map((p) => (
            <li key={p.name}>
              <h3 className="font-display text-lg font-bold text-alabaster">{p.name}</h3>
              <p className="font-mono text-xs text-champagne">{p.period}</p>
              <p className="my-2 text-[15px] leading-relaxed">{p.text}</p>
              <Tags items={p.techStack} />
            </li>
          ))}
        </ul>
      )}
      {show('Certificates') && (
        <ul className="mt-4 space-y-3">
          {CERTIFICATIONS.map((c) => <li key={c.name}><p className="font-medium text-alabaster">{c.name}</p><p className="text-sm">{c.detail}</p></li>)}
        </ul>
      )}
    </article>
  )
}

export const Card = ({ stage, ...props }) => (stage.buildingStyle === 'hub' ? <HubCard stage={stage} {...props} /> : <StageCard stage={stage} />)

export function Header() {
  return (
    <header className="pointer-events-none fixed inset-x-0 top-0 z-20 flex items-center justify-between gap-3 bg-gradient-to-b from-obsidian/80 to-transparent px-4 pt-4 pb-8 sm:px-8">
      <div className="pointer-events-auto flex items-center gap-2 sm:gap-3">
        <img src="/logo.svg" alt="" className="h-7 sm:h-9" />
        <div>
          <h1 className="font-display leading-tight font-bold whitespace-nowrap text-alabaster sm:text-lg">{PROFILE.name}</h1>
          <p className="hidden text-[13px] sm:block">{PROFILE.title}</p>
        </div>
      </div>
      <nav className="pointer-events-auto flex items-center gap-3 sm:gap-4" aria-label="Contact">
        <a href={links.resume} {...outside} className="py-2 text-[15px] font-medium text-alabaster transition hover:text-champagne">Resume</a>
        <a href={links.hire} className="rounded-lg bg-copper px-4 py-2 font-display text-[15px] font-bold text-obsidian transition hover:bg-amber">Hire me</a>
      </nav>
    </header>
  )
}

export function Timeline({ current, onSelect, fill }) {
  const last = CAREER_STAGES.length - 1
  return (
    <nav aria-label="Career timeline" className="glass pointer-events-auto relative rounded-2xl px-2 pt-2 pb-1.5 sm:px-4">
      <ol className="relative flex">
        {/* The rail joins the centres of the first and last dots */}
        <li aria-hidden="true" className="absolute top-[11px] h-0.5 bg-champagne/20" style={{ left: `${50 / (last + 1)}%`, right: `${50 / (last + 1)}%` }}>
          <div ref={fill} className="h-full origin-left bg-gradient-to-r from-copper to-amber" style={{ transform: 'scaleX(0)' }} />
        </li>
        {CAREER_STAGES.map((s, i) => (
          <li key={s.id} className="relative flex-1">
            <button onClick={() => onSelect(i)} aria-current={i === current ? 'step' : undefined} aria-label={`${s.year}: ${s.company}`}
              className="group flex w-full flex-col items-center gap-1 rounded-lg pt-1 pb-1">
              <span className={`size-4 rounded-full border-2 transition duration-300 ${i === current ? 'scale-110 border-champagne bg-copper shadow-[0_0_16px_rgba(224,109,59,.9)]' : i < current ? 'border-copper bg-copper' : 'border-champagne/40 bg-espresso group-hover:border-copper'}`} />
              <span className={`font-mono text-xs transition ${i === current ? 'text-champagne' : 'group-hover:text-alabaster'}`}>{s.year}</span>
              <span className={`hidden truncate text-xs transition sm:block ${i === current ? 'text-alabaster' : 'group-hover:text-alabaster'}`}>{s.short}</span>
            </button>
          </li>
        ))}
      </ol>
    </nav>
  )
}
