import { useEffect, useRef, useState } from "react"
import { addPropertyControls, ControlType, RenderTarget } from "framer"

const BASE = "https://cdn.jsdelivr.net/gh/Molchanov-digital/molchanov-digital.github.io@8b696e4ea704aba2bb15506855f9470f0b653c58/marl/"

const MATERIALS = [
    { id: "walnut", name: "Walnut burl", note: "Warm, busy up close, calm from the sofa.", bg: "#2b1a11", fg: "#f3e6d8", on: "#fff6ea" },
    { id: "verde", name: "Green marble", note: "Cool to the touch. Best with evening light.", bg: "#12291f", fg: "#dfeadd", on: "#f4fff4" },
    { id: "oxblood", name: "Oxblood lacquer", note: "Shows every lamp in the room twice.", bg: "#3b0d13", fg: "#f7e0dc", on: "#fff0ec" },
    { id: "lime", name: "Lime plaster", note: "Two people, three days, no two walls alike.", bg: "#d9d5ca", fg: "#23211c", on: "#23211c" },
]

const PROJECTS = [
    {
        id: "kitchen",
        title: "A kitchen the width of a corridor",
        line: "Cherry and steel, Bath",
        img: "kitchen.jpg",
        ratio: "4 / 3",
        text: "The house is tall and thin, and so was the kitchen. We kept the shape and put everything along two walls: cherry below the counter, steel above it. The steel carries daylight from the one window all the way to the back.",
        facts: [["Place", "Bath, town house"], ["Size", "11 m²"], ["Main material", "Cherry veneer, brushed steel"], ["Time", "7 months"]],
    },
    {
        id: "bath",
        title: "One tile, everywhere",
        line: "Bottle-green bathroom, Porto",
        img: "bath.jpg",
        ratio: "3 / 4",
        text: "A windowless room under a flat roof. We cut one round opening above the bath and covered the rest in a single hand-glazed tile. No two are the same green, so the room moves a little as the sun goes round.",
        facts: [["Place", "Porto, apartment"], ["Size", "6 m²"], ["Main material", "Hand-glazed tile"], ["Time", "4 months"]],
    },
    {
        id: "bedroom",
        title: "The quiet room",
        line: "Felt-lined bedroom, Antwerp",
        img: "bedroom.jpg",
        ratio: "3 / 4",
        text: "The bedroom faces a tram stop. We lined the wall and the ceiling with thick wool felt, and the tram went away. The colour came last: it is the darkest red the mill makes.",
        facts: [["Place", "Antwerp, apartment"], ["Size", "19 m²"], ["Main material", "Wool felt panels"], ["Time", "5 months"]],
    },
]

const CSS = `
@import url("https://fonts.googleapis.com/css2?family=Hedvig+Letters+Serif&family=Schibsted+Grotesk:wght@400;500;600&display=swap");
.ml{--gap:clamp(20px,4vw,64px);width:100%;background:var(--bg);color:var(--fg);font:400 18px/1.55 "Schibsted Grotesk",system-ui,sans-serif;transition:background-color .9s ease,color .9s ease;-webkit-font-smoothing:antialiased;overflow-x:clip}
.ml *{box-sizing:border-box}
.ml h1,.ml h2,.ml h3,.ml p,.ml dl,.ml dd,.ml figure,.ml ol{margin:0;padding:0}
.ml h1,.ml h2,.ml h3{font-family:"Hedvig Letters Serif",Georgia,serif;font-weight:400;letter-spacing:-.022em;line-height:1.02;text-wrap:balance}
.ml a{color:inherit;text-underline-offset:.22em;text-decoration-thickness:1px}
.ml img{display:block;width:100%;height:100%;object-fit:cover}
.ml :focus-visible{outline:2px solid currentColor;outline-offset:4px}
.ml-nav{position:absolute;z-index:5;inset:0 0 auto;display:flex;justify-content:space-between;align-items:baseline;padding:22px var(--gap);transition:color .9s ease}
.ml-nav.static{position:static}
.ml-logo{font:400 34px/1 "Hedvig Letters Serif",Georgia,serif;letter-spacing:-.04em;text-decoration:none}
.ml-nav nav{display:flex;gap:clamp(16px,2.4vw,36px)}
.ml-nav nav a{text-decoration:none;font-weight:500;font-size:16px;padding:8px 0}
.ml-nav nav a:hover{text-decoration:underline}
.ml-hero{position:relative;height:100svh;min-height:620px;overflow:hidden}
.ml-hero.canvas{height:820px}
.ml-layer{position:absolute;inset:0}
.ml-layer img{object-position:50% 62%}
.ml-layer.in{animation:mlwipe 1.15s cubic-bezier(.7,0,.15,1) both}
@keyframes mlwipe{from{clip-path:inset(0 100% 0 0)}to{clip-path:inset(0 0 0 0)}}
.ml-ask{position:absolute;z-index:3;left:var(--gap);right:var(--gap);top:clamp(96px,15vh,170px);transition:color .9s ease}
.ml-ask h1{font-size:clamp(46px,8.2vw,136px);max-width:11ch}
.ml-tray{position:absolute;z-index:4;left:var(--gap);right:var(--gap);bottom:clamp(76px,10vh,96px);display:grid;grid-template-columns:repeat(4,1fr);gap:clamp(8px,1vw,16px)}
.ml-sw{appearance:none;border:0;margin:0;padding:0;background:var(--sbg);color:var(--sfg);text-align:left;font:inherit;cursor:pointer;display:grid;grid-template-columns:clamp(64px,7vw,104px) 1fr;min-height:clamp(64px,7vw,104px);transition:transform .45s cubic-bezier(.2,.8,.2,1)}
.ml-sw:hover{transform:translateY(-6px)}
.ml-sw[aria-pressed=true]{transform:translateY(-14px)}
.ml-sw i{display:block;background-size:900%;background-position:62% 14%}
.ml-sw span{padding:10px 14px;align-self:center;font-weight:500;font-size:16px;line-height:1.25}
.ml-say{display:grid;grid-template-columns:7fr 4fr;gap:var(--gap);padding:clamp(80px,12vw,190px) var(--gap) clamp(56px,7vw,110px);align-items:end}
.ml-say h2{font-size:clamp(32px,4.3vw,70px);line-height:1.1}
.ml-say p{max-width:38ch}
.ml-wide{aspect-ratio:16/8;overflow:hidden}
.ml-works{padding:clamp(80px,11vw,170px) var(--gap);display:grid;grid-template-columns:repeat(12,1fr);column-gap:clamp(16px,2vw,32px);row-gap:clamp(56px,8vw,130px)}
.ml-work{text-decoration:none;display:block}
.ml-work figure{overflow:hidden}
.ml-work img{transition:transform 1.2s cubic-bezier(.2,.8,.2,1)}
.ml-work:hover img{transform:scale(1.035)}
.ml-work h3{font-size:clamp(28px,2.9vw,46px);margin-top:20px}
.ml-work p{margin-top:8px;opacity:.8}
.ml-work:nth-child(1){grid-column:1/10}
.ml-work:nth-child(2){grid-column:2/6}
.ml-work:nth-child(3){grid-column:7/13;margin-top:clamp(0px,9vw,150px)}
.ml-steps{padding:0 var(--gap) clamp(90px,12vw,190px);display:grid;grid-template-columns:4fr 7fr;gap:var(--gap)}
.ml-steps h2{font-size:clamp(34px,4.3vw,70px)}
.ml-steps ol{list-style:none}
.ml-steps li{display:grid;grid-template-columns:minmax(110px,1fr) 3fr;gap:24px;padding:26px 0;border-top:1px solid color-mix(in srgb,currentColor 28%,transparent)}
.ml-steps li b{font-weight:600}
.ml-end{padding:clamp(60px,8vw,120px) var(--gap) 88px;background:var(--fg);color:var(--bg);transition:background-color .9s ease,color .9s ease}
.ml-end h2{font-size:clamp(46px,9vw,150px);max-width:10ch}
.ml-mail{display:inline-block;margin-top:clamp(28px,4vw,56px);font-size:clamp(22px,2.4vw,36px)}
.ml-foot{display:flex;flex-wrap:wrap;justify-content:space-between;gap:12px 40px;margin-top:clamp(70px,10vw,150px);font-size:15px}
.ml-ph{padding:clamp(40px,6vw,90px) var(--gap) clamp(36px,4vw,64px)}
.ml-ph h1{font-size:clamp(44px,7.4vw,124px);max-width:13ch}
.ml-case{padding:0 var(--gap) clamp(90px,11vw,170px);display:grid;grid-template-columns:7fr 4fr;gap:var(--gap);align-items:start}
.ml-case .txt{position:sticky;top:40px}
.ml-case .txt>p{font-size:clamp(19px,1.5vw,23px);max-width:36ch}
.ml-case dl{margin-top:36px}
.ml-case dl div{display:grid;grid-template-columns:1fr 1.4fr;gap:16px;padding:14px 0;border-top:1px solid color-mix(in srgb,currentColor 28%,transparent)}
.ml-case dt{opacity:.75}
.ml-pick{display:flex;flex-wrap:wrap;gap:10px 28px;margin-top:30px}
.ml-pick button{appearance:none;background:none;border:0;padding:8px 0;color:inherit;font:500 17px/1.3 "Schibsted Grotesk",sans-serif;cursor:pointer;border-bottom:1px solid transparent}
.ml-pick button[aria-pressed=true]{border-color:currentColor}
.ml-two{padding:clamp(80px,11vw,170px) var(--gap);display:grid;grid-template-columns:1fr 1fr;gap:var(--gap)}
.ml-two h2{font-size:clamp(32px,3.6vw,58px);margin-bottom:24px}
.ml-two p+p{margin-top:16px}
.ml-two p{max-width:46ch}
@media(max-width:809px){
.ml{font-size:17px}
.ml-hero{min-height:560px}
.ml-layer img{object-position:58% 50%}
.ml-tray{grid-template-columns:repeat(4,1fr)}
.ml-sw{display:block}
.ml-sw i{height:68px}
.ml-sw span{display:block;padding:8px;font-size:13px;min-height:48px}
.ml-say,.ml-steps,.ml-case,.ml-two{grid-template-columns:1fr}
.ml-work:nth-child(n){grid-column:1/-1;margin-top:0}
.ml-work:nth-child(2){grid-column:1/10}
.ml-work:nth-child(3){grid-column:3/-1}
.ml-steps li{grid-template-columns:1fr;gap:6px}
.ml-wide{aspect-ratio:4/3}
.ml-case .txt{position:static}
}
@media(prefers-reduced-motion:reduce){.ml,.ml *{animation:none!important;transition:none!important}}
`

/**
 * Marl, a made-up interiors studio.
 * @framerSupportedLayoutWidth any-prefer-fixed
 * @framerSupportedLayoutHeight auto
 */
export default function Marl(props) {
    const { page = "home", question, intro, about, mail, start = "walnut", samples, base = BASE } = props
    const canvas = RenderTarget.current() === RenderTarget.canvas
    const pic = (n) => base + n
    const first = Math.max(0, MATERIALS.findIndex((m) => m.id === start))
    const [cur, setCur] = useState(first)
    const [prev, setPrev] = useState(first)
    const [turn, setTurn] = useState(0)
    const [work, setWork] = useState(0)
    const touched = useRef(false)

    const choose = (i) => {
        if (i === cur) return
        touched.current = true
        setPrev(cur)
        setCur(i)
        setTurn((t) => t + 1)
        try { localStorage.setItem("marl-material", MATERIALS[i].id) } catch (e) {}
    }

    useEffect(() => {
        if (canvas) return
        try {
            const i = MATERIALS.findIndex((m) => m.id === localStorage.getItem("marl-material"))
            if (i >= 0) { setCur(i); setPrev(i) }
        } catch (e) {}
        const p = PROJECTS.findIndex((x) => x.id === new URLSearchParams(window.location.search).get("p"))
        if (p >= 0) setWork(p)
        MATERIALS.forEach((m) => { const im = new Image(); im.src = pic("wall-" + m.id + ".jpg") })
    }, [])

    const m = MATERIALS[cur]
    const w = PROJECTS[work]
    const vars: any = { "--bg": m.bg, "--fg": m.fg }

    const nav = (
        <header className={"ml-nav" + (page === "home" ? "" : " static")} style={page === "home" ? { color: m.on } : undefined}>
            <a className="ml-logo" href="./">marl</a>
            <nav aria-label="Main">
                <a href="./work">Work</a>
                <a href="./studio">Studio</a>
                <a href="#write">Write to us</a>
            </nav>
        </header>
    )

    const end = (
        <footer className="ml-end" id="write">
            <h2>Tell us about the room.</h2>
            <a className="ml-mail" href={"mailto:" + mail}>{mail}</a>
            <div className="ml-foot">
                <span>Marl is an invented studio, made as a design sample.</span>
                <span>Site by <a href="https://molchanov-digital.github.io/">Dmytro Molchanov</a></span>
            </div>
        </footer>
    )

    return (
        <div className="ml" style={{ ...props.style, ...vars }}>
            <style dangerouslySetInnerHTML={{ __html: CSS }} />
            {nav}
            {page === "home" && (
                <main>
                    <section className={"ml-hero" + (canvas ? " canvas" : "")}>
                        <div className="ml-layer"><img src={pic("wall-" + MATERIALS[prev].id + ".jpg")} alt="" /></div>
                        <div key={turn} className={"ml-layer" + (turn ? " in" : "")}>
                            <img src={pic("wall-" + m.id + ".jpg")} alt={"Living room with one full wall in " + m.name.toLowerCase()} />
                        </div>
                        <div className="ml-ask" style={{ color: m.on }}><h1>{question}</h1></div>
                        <div className="ml-tray" role="group" aria-label="Choose a wall">
                            {MATERIALS.map((x, i) => (
                                <button key={x.id} className="ml-sw" aria-pressed={i === cur} onClick={() => choose(i)} style={{ "--sbg": x.bg, "--sfg": x.fg } as any}>
                                    <i style={{ backgroundImage: `url(${pic("wall-" + x.id + ".jpg")})` }} />
                                    <span>{x.name}</span>
                                </button>
                            ))}
                        </div>
                    </section>
                    <section className="ml-say">
                        <h2>{intro}</h2>
                        <p aria-live="polite">You picked {m.name.toLowerCase()}. {m.note}</p>
                    </section>
                    <div className="ml-wide"><img src={samples?.src || pic("samples.jpg")} alt="Samples of wood, marble, lacquer, plaster and wool on a work table" loading="lazy" /></div>
                    <section className="ml-works" aria-label="Work">
                        {PROJECTS.map((x) => (
                            <a key={x.id} className="ml-work" href={"./work?p=" + x.id}>
                                <figure style={{ aspectRatio: x.ratio }}><img src={pic(x.img)} alt={x.line} loading="lazy" /></figure>
                                <h3>{x.title}</h3>
                                <p>{x.line}</p>
                            </a>
                        ))}
                    </section>
                    <section className="ml-steps">
                        <h2>How a room gets made</h2>
                        <ol>
                            <li><b>Weeks 1 to 2</b><span>We come over, measure, and leave a box of samples. You live with them for a few days.</span></li>
                            <li><b>Weeks 3 to 8</b><span>Drawings, prices and one full-size piece of the wall, so you decide by looking at the real thing.</span></li>
                            <li><b>After that</b><span>We build. One person from the studio is on site every week and picks up the phone.</span></li>
                        </ol>
                    </section>
                </main>
            )}
            {page === "work" && (
                <main>
                    <div className="ml-ph">
                        <h1>{w.title}</h1>
                        <div className="ml-pick" role="group" aria-label="Choose a project">
                            {PROJECTS.map((x, i) => (
                                <button key={x.id} aria-pressed={i === work} onClick={() => setWork(i)}>{x.line}</button>
                            ))}
                        </div>
                    </div>
                    <section className="ml-case">
                        <figure style={{ aspectRatio: w.ratio }}><img key={w.id} src={pic(w.img)} alt={w.line} /></figure>
                        <div className="txt">
                            <p>{w.text}</p>
                            <dl>{w.facts.map(([k, v]) => (<div key={k}><dt>{k}</dt><dd>{v}</dd></div>))}</dl>
                        </div>
                    </section>
                </main>
            )}
            {page === "studio" && (
                <main>
                    <div className="ml-ph"><h1>{about}</h1></div>
                    <div className="ml-wide"><img src={samples?.src || pic("samples.jpg")} alt="Samples of wood, marble, lacquer, plaster and wool on a work table" /></div>
                    <section className="ml-two">
                        <div>
                            <h2>If you have a room</h2>
                            <p>We take on homes, small hotels and restaurants. The person you meet first is the person who draws your room.</p>
                            <p>We say no when we can't be on site every week, so ask early.</p>
                        </div>
                        <div>
                            <h2>If you draw rooms</h2>
                            <p>We are looking for designers who would rather hold a sample than open a mood board. Your name goes on every project you lead.</p>
                            <p>Send three rooms and tell us what you would change in them now.</p>
                        </div>
                    </section>
                </main>
            )}
            {end}
        </div>
    )
}

Marl.defaultProps = {
    page: "home",
    question: "What should this wall be?",
    intro: "We start every room with one material. We get it right at full size, and it decides the rest.",
    about: "A studio that thinks with its hands.",
    mail: "hello@marl.example",
    start: "walnut",
}

addPropertyControls(Marl, {
    page: { type: ControlType.Enum, title: "Page", options: ["home", "work", "studio"], optionTitles: ["Home", "Work", "Studio"] },
    question: { type: ControlType.String, title: "Question", hidden: (p) => p.page !== "home" },
    intro: { type: ControlType.String, title: "Intro", displayTextArea: true, hidden: (p) => p.page !== "home" },
    about: { type: ControlType.String, title: "Headline", displayTextArea: true, hidden: (p) => p.page !== "studio" },
    start: { type: ControlType.Enum, title: "First wall", options: ["walnut", "verde", "oxblood", "lime"], optionTitles: ["Walnut", "Marble", "Lacquer", "Plaster"] },
    samples: { type: ControlType.ResponsiveImage, title: "Samples photo" },
    mail: { type: ControlType.String, title: "Email" },
})
