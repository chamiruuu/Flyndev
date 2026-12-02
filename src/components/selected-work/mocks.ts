import type { MockKey } from "@/lib/site";

/*
 * The four project preview screens, copied from the reference (MOCK). Static, trusted markup.
 * Font families point at the next/font variables instead of the Google Fonts names.
 */
const F = "style='font-family:var(--font-geist-mono),ui-monospace,monospace'";
const H = "style='font-family:var(--font-michroma),Michroma,sans-serif'";
const I = "style='font-family:var(--font-body),system-ui,sans-serif'";

export const MOCK: Record<MockKey, string> = {
  hangar:
    "<svg viewBox='0 0 400 300' preserveAspectRatio='xMidYMid slice'><rect width='400' height='300' fill='#141414'/>" +
    "<rect x='0' y='0' width='400' height='34' fill='#1c1c1c'/><circle cx='18' cy='17' r='4' fill='#FF5E00'/><text x='30' y='21' fill='#FFF5ED' font-size='10' " +
    F +
    " letter-spacing='2'>HANGAR</text>" +
    "<text x='24' y='66' fill='#FFF5ED' font-size='17' " +
    H +
    ">Client Project</text><text x='24' y='84' fill='#9a948d' font-size='9' " +
    F +
    ">FLY-2026-001 · WEBSITE</text>" +
    "<rect x='292' y='52' width='84' height='22' rx='11' fill='#FF5E00'/><text x='334' y='67' text-anchor='middle' fill='#141414' font-size='9' " +
    F +
    " font-weight='500'>AIRBORNE</text>" +
    "<text x='24' y='116' fill='#9a948d' font-size='8' " +
    F +
    " letter-spacing='2'>FLIGHT PATH — 65%</text>" +
    "<rect x='24' y='124' width='352' height='4' rx='2' fill='#2a2a2a'/><rect x='24' y='124' width='229' height='4' rx='2' fill='#FF5E00'/><path d='M253 118l10 8-10 8-3-8z' fill='#FFF5ED'/>" +
    "<g " +
    F +
    " font-size='10' fill='#FFF5ED'>" +
    "<rect x='24' y='150' width='352' height='34' rx='4' fill='#1c1c1c'/><circle cx='40' cy='167' r='5' fill='#59d98e'/><text x='56' y='171'>Flight plan · wireframes</text><text x='360' y='171' text-anchor='end' fill='#59d98e'>CLEARED</text>" +
    "<rect x='24' y='192' width='352' height='34' rx='4' fill='#1c1c1c'/><circle cx='40' cy='209' r='5' fill='#FF5E00'/><text x='56' y='213'>Assembly · build</text><text x='360' y='213' text-anchor='end' fill='#FF5E00'>EN ROUTE</text>" +
    "<rect x='24' y='234' width='352' height='34' rx='4' fill='#1c1c1c'/><circle cx='40' cy='251' r='5' fill='none' stroke='#9a948d'/><text x='56' y='255' fill='#9a948d'>Test flight review</text><text x='360' y='255' text-anchor='end' fill='#9a948d'>SCHEDULED</text></g></svg>",
  site:
    "<svg viewBox='0 0 400 300' preserveAspectRatio='xMidYMid slice'><rect width='400' height='300' fill='#141414'/>" +
    "<g fill='none' stroke='#FFF5ED' stroke-opacity='.22'><circle cx='270' cy='160' r='40'/><circle cx='270' cy='160' r='80'/><circle cx='270' cy='160' r='120'/><path d='M150 160h240M270 40v240'/></g>" +
    "<path d='M270 160L270 40A120 120 0 0 1 354 74Z' fill='#FF5E00' fill-opacity='.22'/><line x1='270' y1='160' x2='354' y2='74' stroke='#FF5E00' stroke-width='2'/>" +
    "<circle cx='300' cy='120' r='4' fill='#FF5E00'/><circle cx='225' cy='195' r='3' fill='#FFF5ED'/><circle cx='320' cy='205' r='3' fill='#FFF5ED'/>" +
    "<text x='28' y='34' fill='#FFF5ED' font-size='11' " +
    F +
    " letter-spacing='3'>FLYNDEV.</text>" +
    "<g " +
    F +
    " font-size='8' fill='#9a948d' letter-spacing='2'><text x='250' y='34'>SERVICES</text><text x='312' y='34'>WORK</text><text x='350' y='34'>CONTACT</text></g>" +
    "<text x='28' y='190' fill='#FFF5ED' font-size='17' " +
    H +
    ">Cleared for</text><text x='28' y='214' fill='#FF5E00' font-size='17' " +
    H +
    ">takeoff.</text>" +
    "<rect x='28' y='234' width='92' height='24' rx='2' fill='#FF5E00'/><text x='74' y='250' text-anchor='middle' fill='#141414' font-size='8' " +
    F +
    " font-weight='500' letter-spacing='1.5'>PLAN YOUR FLIGHT</text></svg>",
  cafe:
    "<svg viewBox='0 0 400 300' preserveAspectRatio='xMidYMid slice'><rect width='400' height='300' fill='#f3e9dc'/>" +
    "<rect width='400' height='36' fill='#2b1d14'/><text x='20' y='23' fill='#f3e9dc' font-size='12' " +
    H +
    ">HARBOR</text>" +
    "<g " +
    F +
    " font-size='8' fill='#d8c8b4' letter-spacing='1.5'><text x='250' y='23'>MENU</text><text x='296' y='23'>VISIT</text><text x='338' y='23'>ORDER</text></g>" +
    "<text x='24' y='92' fill='#2b1d14' font-size='19' " +
    H +
    ">Slow mornings,</text><text x='24' y='118' fill='#b24a14' font-size='19' " +
    H +
    ">strong coffee.</text>" +
    "<text x='24' y='146' fill='#5a4636' font-size='10' " +
    I +
    ">Small-batch roasts. Open daily from 7am.</text>" +
    "<rect x='24' y='162' width='96' height='26' rx='13' fill='#2b1d14'/><text x='72' y='179' text-anchor='middle' fill='#f3e9dc' font-size='9' " +
    F +
    " letter-spacing='1.5'>ORDER AHEAD</text>" +
    "<circle cx='318' cy='118' r='62' fill='#e5d3bd'/><ellipse cx='318' cy='132' rx='34' ry='10' fill='#2b1d14' opacity='.12'/><path d='M290 98h56l-6 40a14 14 0 0 1-14 12h-16a14 14 0 0 1-14-12z' fill='#fff'/><path d='M346 108h8a8 8 0 0 1 0 16h-10' fill='none' stroke='#fff' stroke-width='5'/><rect x='296' y='104' width='44' height='8' fill='#b24a14' opacity='.85'/>" +
    "<g><rect x='24' y='218' width='104' height='56' rx='6' fill='#e5d3bd'/><rect x='148' y='218' width='104' height='56' rx='6' fill='#d8c0a2'/><rect x='272' y='218' width='104' height='56' rx='6' fill='#e5d3bd'/></g></svg>",
  ledger:
    "<svg viewBox='0 0 400 300' preserveAspectRatio='xMidYMid slice'><rect width='400' height='300' fill='#eef1f5'/>" +
    "<rect width='84' height='300' fill='#17212e'/><g fill='#8ea1b8'><rect x='16' y='24' width='52' height='8' rx='4'/><rect x='16' y='56' width='40' height='6' rx='3' opacity='.6'/><rect x='16' y='76' width='46' height='6' rx='3' opacity='.6'/><rect x='16' y='96' width='34' height='6' rx='3' opacity='.6'/></g>" +
    "<text x='104' y='32' fill='#17212e' font-size='13' " +
    H +
    ">Meridian</text>" +
    "<g " +
    F +
    "><rect x='104' y='48' width='88' height='52' rx='6' fill='#fff'/><text x='114' y='68' fill='#6b7a8c' font-size='7' letter-spacing='1'>SHIPMENTS</text><text x='114' y='90' fill='#17212e' font-size='16' font-weight='500'>1,284</text>" +
    "<rect x='204' y='48' width='88' height='52' rx='6' fill='#fff'/><text x='214' y='68' fill='#6b7a8c' font-size='7' letter-spacing='1'>AUTO-HANDLED</text><text x='214' y='90' fill='#d9531e' font-size='16' font-weight='500'>92%</text>" +
    "<rect x='304' y='48' width='80' height='52' rx='6' fill='#fff'/><text x='314' y='68' fill='#6b7a8c' font-size='7' letter-spacing='1'>HOURS SAVED</text><text x='314' y='90' fill='#17212e' font-size='16' font-weight='500'>38</text></g>" +
    "<rect x='104' y='114' width='280' height='92' rx='6' fill='#fff'/><g fill='#cfd8e3'><rect x='122' y='170' width='20' height='26'/><rect x='156' y='156' width='20' height='40'/><rect x='190' y='164' width='20' height='32'/><rect x='224' y='146' width='20' height='50'/><rect x='258' y='150' width='20' height='46'/></g><rect x='292' y='132' width='20' height='64' fill='#d9531e'/><rect x='326' y='142' width='20' height='54' fill='#cfd8e3'/>" +
    "<g><rect x='104' y='222' width='64' height='34' rx='6' fill='#17212e'/><rect x='198' y='222' width='64' height='34' rx='6' fill='#fff' stroke='#cfd8e3'/><rect x='292' y='222' width='64' height='34' rx='6' fill='#d9531e'/>" +
    "<path d='M168 239h30M262 239h30' stroke='#8ea1b8' stroke-width='2' stroke-dasharray='3 3'/></g></svg>",
};
