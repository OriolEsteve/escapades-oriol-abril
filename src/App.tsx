import { useEffect, useRef, useState, type ReactNode } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { CarFront, Compass, ExternalLink, MapPin, Moon, Route, Waves } from 'lucide-react';

type TripId = 'jervis' | 'port' | 'phuket';
type Section = 'Allotjament' | 'Transport' | 'Itinerari' | 'Activitats';
const UPDATED = 'Actualitzat a 30 de desembre de 2026';
const SECTIONS: Section[] = ['Allotjament', 'Transport', 'Itinerari', 'Activitats'];
const TRIPS: { id: TripId; name: string; eyebrow: string; subtitle: string; state: string }[] = [
  { id: 'jervis', name: 'Jervis Bay', eyebrow: 'Austràlia · escapada curta', subtitle: '1–2 de gener de 2027 · Jervis Bay · Abril i Oriol', state: 'Dues jornades · una nit' },
  { id: 'port', name: 'Port Stephens', eyebrow: 'Austràlia · cap de setmana', subtitle: '22–23 de gener de 2027 · Port Stephens · Abril, Oriol i Laia', state: 'Dues jornades' },
  { id: 'phuket', name: 'Phuket', eyebrow: 'Tailàndia · viatge llarg', subtitle: '17 de febrer–1 de març de 2027 · Phuket, Tailàndia · Abril i Oriol', state: 'Idea per planificar' },
];

function mapsSearch(place: string) {
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(place)}`;
}
function mapsDirections(origin: string, destination: string) {
  return `https://www.google.com/maps/dir/?api=1&origin=${encodeURIComponent(origin)}&destination=${encodeURIComponent(destination)}&travelmode=driving`;
}

function MapLink({ label, href }: { label: string; href: string }) {
  return <a className="map-link" href={href} target="_blank" rel="noopener noreferrer" data-testid={`link-map-${label.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`}>
    <span>{label}</span><ExternalLink size={14} aria-hidden="true" />
  </a>;
}
function Card({ title, icon, children, className = '' }: { title: string; icon: ReactNode; children: ReactNode; className?: string }) {
  return <section className={`card ${className}`}><div className="card-heading"><span className="icon-box">{icon}</span><h3>{title}</h3></div>{children}</section>;
}
function Detail({ label, value, testId }: { label: string; value: string; testId?: string }) {
  return <div className="detail-line"><span>{label}</span><strong data-testid={testId}>{value}</strong></div>;
}
type MapPlace = { name: string; lat: number; lng: number };
function RealRouteMap({ places, center, zoom = 12 }: { places: MapPlace[]; center: [number, number]; zoom?: number }) {
  const mapElement = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!mapElement.current) return;
    const map = L.map(mapElement.current, { scrollWheelZoom: false }).setView(center, zoom);
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">OpenStreetMap contributors</a>', subdomains: ['a', 'b', 'c'], maxZoom: 19
    }).addTo(map);
    const points = places.map((place, index) => {
      L.circleMarker([place.lat, place.lng], { radius: 7, color: '#f8f5e9', weight: 3, fillColor: index === 0 ? '#b48250' : '#426b50', fillOpacity: 1 })
        .addTo(map).bindTooltip(place.name, { direction: 'top', offset: [0, -7] });
      return [place.lat, place.lng] as [number, number];
    });
    if (points.length > 1) map.fitBounds(L.latLngBounds(points).pad(.2));
    else if (points.length === 1) map.setView(points[0], zoom);
    const resize = () => map.invalidateSize();
    window.setTimeout(resize, 120);
    return () => map.remove();
  }, [places, center, zoom]);
  return <div className="real-route-map" ref={mapElement} role="img" aria-label={`Mapa amb els punts d’interès: ${places.map(p => p.name).join(', ')}`} />;
}

function RouteOverview() {
  const places: MapPlace[] = [
    { name: 'Huskisson', lat: -35.0408, lng: 150.6728 },
    { name: 'Greenfield Beach', lat: -35.08806, lng: 150.69083 },
    { name: 'Chinamans Beach', lat: -35.09534, lng: 150.69327 },
    { name: 'Hyams Beach', lat: -35.1017, lng: 150.6935 },
    { name: 'Green Patch', lat: -35.13786, lng: 150.72412 },
    { name: 'Scottish Rocks', lat: -35.13667, lng: 150.74101 },
    { name: 'Hole in the Wall', lat: -35.13395, lng: 150.75135 },
    { name: 'Murrays Beach', lat: -35.12587, lng: 150.75923 },
    { name: 'Governors Head Lookout', lat: -35.12470, lng: 150.76422 },
    { name: 'Cape St George Lighthouse', lat: -35.15194, lng: 150.76139 },
  ];
  return <Card title="Mapa de l’itinerari" icon={<MapPin size={16} />} className="route-card">
    <RealRouteMap places={places} center={[-35.105, 150.725]} zoom={12} />
    <p className="route-caption">Mapa real de Jervis Bay · punts principals dels dos dies, sense traçat connectat</p>
  </Card>;
}
function JervisPlaceLinks() {
  return <Card title="Llocs i enllaços" icon={<MapPin size={16} />}>
    <div className="link-list">
      <MapLink label="Huskisson" href={mapsSearch('Huskisson, NSW, Australia')} />
      <MapLink label="Greenfield Beach" href={mapsSearch('Greenfield Beach, Jervis Bay, NSW')} />
      <MapLink label="White Sands Walk + Scribbly Gum Track" href={mapsSearch('White Sands Walk Scribbly Gum Track, Jervis Bay, NSW')} />
      <MapLink label="Chinamans Beach" href={mapsSearch('Chinamans Beach, Jervis Bay, NSW')} />
      <MapLink label="Hyams Beach" href={mapsSearch('Hyams Beach, NSW, Australia')} />
      <MapLink label="Green Patch" href={mapsSearch('Green Patch, Booderee National Park, NSW')} />
      <MapLink label="Scottish Rocks" href={mapsSearch('Scottish Rocks Beach, Booderee National Park, NSW')} />
      <MapLink label="Hole in the Wall" href={mapsSearch('Hole in the Wall, Booderee National Park, NSW')} />
      <MapLink label="Murrays Beach" href={mapsSearch('Murrays Beach, Booderee National Park, NSW')} />
      <MapLink label="Governors Head Lookout" href={mapsSearch('Governors Head Lookout, Booderee National Park, NSW')} />
      <MapLink label="Cape St George Lighthouse" href={mapsSearch('Cape St George Lighthouse, Booderee National Park, NSW')} />
      <MapLink label="Passis i taxes · Booderee National Park" href="https://booderee.gov.au/plan/park-passes-permits/" />
      <MapLink label="Avisos i tancaments · Booderee" href="https://booderee.gov.au/news/" />
    </div>
  </Card>;
}

function JervisAccommodation() {
  return <div className="content-panel" key="jervis-Allotjament">
    <div className="intro-row"><div><div className="eyebrow">Nit a Jervis Bay</div><h2 className="panel-title">Dormir senzill, amb cautela</h2></div><span className="badge">1 nit</span></div>
    <div className="content-grid">
      <div className="stack">
        <div className="notice caution" data-testid="notice-car-sleep"><Moon size={18} /><p><strong>Important: dormir al cotxe</strong></p></div>
        <div className="notice"><Compass size={18} /><p>Verifiqueu les normes locals i l’aparcament nocturn permès abans de comptar-hi; no s’ha d’assumir que dormir al cotxe sigui autoritzat.</p></div>
        <Card title="Allotjament" icon={<Moon size={16} />}>
          <div className="detail-list">
            <Detail label="Pla" value="Dormir al cotxe" testId="text-jervis-sleep-plan" />
            <Detail label="Reserva d’allotjament" value="No n’hi ha" testId="text-jervis-no-booking" />
            <Detail label="Durada" value="Una nit" />
          </div>
        </Card>
      </div>
      <Card title="Reserves i pendents" icon={<Compass size={16} />}>
        <div className="detail-list">
          <Detail label="Allotjament" value="Sense reserva" />
          <Detail label="Pla de nit" value="Dormir al cotxe" />
          <Detail label="Aparcament nocturn" value="Per verificar" />
        </div>
      </Card>
    </div>
  </div>;
}

function JervisTransport() {
  return <div className="content-panel" key="jervis-Transport">
    <div className="intro-row"><div><div className="eyebrow">Lloguer de vehicle</div><h2 className="panel-title">Com ens desplacem</h2></div><span className="badge">Reserva compartida</span></div>
    <div className="content-grid">
      <div className="stack">
        <Card title="Transport" icon={<CarFront size={16} />}>
          <div className="detail-list">
            <Detail label="Empresa" value="Bargain Car Rentals" />
            <Detail label="Referència" value="U-SYD-2157563" />
            <Detail label="Vehicle" value="Compact SUV" testId="text-rental-vehicle" />
            <Detail label="Recollida" value="Sydney Airport · 1 gen · 07:00" />
            <Detail label="Devolució" value="Sydney Airport · 2 gen · abans de les 20:00" />
            <Detail label="Lloguer base" value="$103.76" testId="text-rental-base" />
            <Detail label="Assegurança" value="Platinum & Roadside Assistance" />
            <Detail label="Lloguer + assegurança" value="$213.74" testId="text-rental-total" />
          </div>
          <MapLink label="Web oficial · Bargain Car Rentals Sydney Airport" href="https://bargaincarrentals.com.au/locations/sydney-airport/" />
        </Card>
        <div className="notice"><p>La sucursal de Bargain és fora de les terminals, a <strong>1581 Botany Road, Botany</strong>, i el web indica un servei de shuttle gratuït. Reviseu les instruccions de recollida del bo per confirmar el punt exacte.</p></div>
      </div>
      <Card title="Llocs i trajectes" icon={<MapPin size={16} />}>
        <div className="link-list">
          <MapLink label="Oficina Bargain · Botany Road" href={mapsSearch('1581 Botany Road, Botany NSW 2019')} />
          <MapLink label="Sydney Airport" href={mapsSearch('Sydney Airport')} />
          <MapLink label="Conducció · Botany → Huskisson" href={mapsDirections('1581 Botany Road, Botany NSW 2019', 'Huskisson, NSW, Australia')} />
          <MapLink label="Conducció · Huskisson → Botany" href={mapsDirections('Huskisson, NSW, Australia', '1581 Botany Road, Botany NSW 2019')} />
        </div>
        <p className="route-caption">Trajecte inicial aproximat: 183 km / 2 h 20 min sense trànsit, més el temps de recollida i el shuttle.</p>
      </Card>
    </div>
  </div>;
}

type TimelineEntry = { time: string; title: string; body: string; map?: [string, string]; extra?: [string, string][]; route?: [string, string] };
const JERVIS_DAY1: TimelineEntry[] = [
  { time: '07:00', title: 'Recollida del cotxe · Sydney Airport', body: 'Recollida del Compact SUV a Bargain Car Rentals. Comenceu la ruta cap al sud per la Grand Pacific Drive, en direcció a Bald Hill Lookout i Sea Cliff Bridge. Sortiu amb aigua, protecció solar i marge per al trànsit de Cap d’Any.', map: ['Sydney Airport', mapsSearch('Sydney Airport')], route: ['Ruta amb parades · Google Maps', 'https://www.google.com/maps/dir/?api=1&origin=Sydney+Airport&destination=Greenfield+Beach+Vincentia&waypoints=Bald+Hill+Lookout%7CSea+Cliff+Bridge&travelmode=driving'] },
  { time: '08:15–08:45', title: 'Bald Hill Lookout · vistes panoràmiques', body: 'Primera parada a Stanwell Tops per contemplar la costa de l’Illawarra des del mirador. En dies de vent favorable és habitual veure parapents enlairant-se o volant davant del penya-segat. Dediqueu-hi uns 20–30 minuts per gaudir de les vistes i fer fotografies; el lloc és exposat al vent.', map: ['Bald Hill Lookout', mapsSearch('Bald Hill Lookout, Stanwell Tops NSW')] },
  { time: '09:00–09:45', title: 'Sea Cliff Bridge · passeig sobre l’oceà', body: 'Continueu per Lawrence Hargrave Drive fins al pont, un dels trams més icònics de la Grand Pacific Drive. Aparqueu només en espais habilitats i camineu una part o tot el pont pel pas de vianants per veure la carretera corbada sobre el mar i els penya-segats. Reserveu uns 30–45 minuts; l’aparcament pot ser limitat en dies festius.', map: ['Sea Cliff Bridge', mapsSearch('Sea Cliff Bridge, Clifton NSW')] },
  { time: '12:00 aprox.', title: 'Greenfield Beach · primera parada a Jervis Bay', body: 'Després de la ruta panoràmica, arribeu a la zona de Vincentia. Feu una primera pausa a Greenfield Beach per descobrir la sorra blanca i l’aigua turquesa; si aneu bé de temps i les condicions són bones, podeu fer un bany curt abans de la caminada.', map: ['Greenfield Beach', mapsSearch('Greenfield Beach, Jervis Bay, NSW')] },
  { time: '12:30–14:00', title: 'White Sands Walk + Scribbly Gum Track', body: 'Caminada circular d’uns 2,5 km, aproximadament 1–1,5 hores i dificultat moderada (Grade 3). Combina bosc costaner, vegetació autòctona i trams de platja; durant el recorregut es passa per la zona de Chinamans Beach. Comenceu-la amb aigua i calçat adequat, i ajusteu el ritme a la calor.', map: ['White Sands Walk', mapsSearch('White Sands Walk, Jervis Bay, NSW')], extra: [['Chinamans Beach', mapsSearch('Chinamans Beach, Jervis Bay, NSW')]] },
  { time: '14:15–16:00', title: 'Hyams Beach · bany i pícnic', body: 'Parada llarga a la platja més emblemàtica de la badia, coneguda per la seva sorra molt blanca. Feu el bany, passegeu per la costa i dineu de pícnic. Amb l’aturada panoràmica del matí, aquesta serà la vostra estona principal de platja; porteu el dinar preparat.', map: ['Hyams Beach', mapsSearch('Hyams Beach, NSW, Australia')] },
  { time: '16:15–17:15', title: 'Chinamans Beach o Greenfield Beach', body: 'Última estona de platja, segons el temps disponible, l’aparcament i les condicions del mar. Podeu descansar, fer un altre bany o provar una sessió curta de snorkel només si la visibilitat, el vent i l’onatge són favorables.', map: ['Chinamans Beach', mapsSearch('Chinamans Beach, Jervis Bay, NSW')], extra: [['Greenfield Beach', mapsSearch('Greenfield Beach, Jervis Bay, NSW')]] },
  { time: '17:45–18:00', title: 'Huskisson · passeig i sopar', body: 'Desplaçament fins al principal nucli turístic de la badia. Passegeu pel waterfront i el centre i acabeu el dia sopant. Com que és Cap d’Any, comproveu prèviament quins restaurants obren i si cal reservar.', map: ['Huskisson waterfront', mapsSearch('Huskisson waterfront, NSW, Australia')] },
];
const JERVIS_DAY2: TimelineEntry[] = [
  { time: '07:00', title: 'Sortida de Huskisson', body: 'Sortida cap a Booderee National Park per aprofitar les primeres hores del matí i arribar a Green Patch cap a les 07:30.', map: ['Green Patch', mapsSearch('Green Patch, Booderee National Park, NSW')] },
  { time: '07:30', title: 'Green Patch · observació de fauna', body: 'Passeig tranquil entre la vegetació i la platja per mirar de veure cangurs, wallabies i ocells autòctons. Les primeres hores poden ser interessants per observar fauna. No alimenteu els animals i manteniu-hi distància; no toqueu animals malalts o morts.', map: ['Green Patch', mapsSearch('Green Patch, Booderee National Park, NSW')] },
  { time: '08:30', title: 'Murrays Beach · snorkel', body: 'Temps per nedar i explorar la badia protegida per Bowen Island. La zona de les plataformes rocoses és especialment interessant per observar peixos i altra vida marina. Durada prevista: aproximadament 1,5 hores, sempre condicionada per la visibilitat, el vent i l’estat del mar.', map: ['Murrays Beach', mapsSearch('Murrays Beach, Booderee National Park, NSW')] },
  { time: '10:30', title: 'Governors Head Lookout', body: 'Excursió d’anada i tornada des de l’aparcament de Murrays Beach. El mirador és a uns 1,1 km per trajecte; calculeu aproximadament 40–50 minuts en total. Caminada fàcil (Grade 2) amb vistes sobre Bowen Island, la costa i Jervis Bay.', map: ['Governors Head Lookout', mapsSearch('Governors Head Lookout, Booderee National Park, NSW')] },
  { time: '11:30', title: 'Scottish Rocks i Hole in the Wall', body: 'Tornada a la zona de Green Patch per descobrir dues petites zones de costa. Scottish Rocks destaca per les plataformes rocoses i el snorkel; Hole in the Wall és una platja de forma semicircular a uns 400 m del pàrquing. Durada conjunta orientativa: 45–60 minuts; adapteu la visita a la marea i a les condicions del mar.', map: ['Scottish Rocks', mapsSearch('Scottish Rocks Beach, Booderee National Park, NSW')], extra: [['Hole in the Wall', mapsSearch('Hole in the Wall, Booderee National Park, NSW')]] },
  { time: '13:00', title: 'Dinar i descans a Green Patch', body: 'Pícnic i pausa a la zona de dia de Green Patch, que disposa de taules i instal·lacions. Porteu menjar i beguda des de Huskisson: no convé dependre de trobar establiments oberts dins del parc.', map: ['Green Patch', mapsSearch('Green Patch, Booderee National Park, NSW')] },
  { time: '14:00', title: 'Última estona de platja o Cape St George Lighthouse', body: 'Temps flexible per fer un últim bany, passejar per Green Patch o observar la natura. Com a alternativa, i només si aneu bé de temps, podeu desviar-vos fins a les restes de Cape St George Lighthouse i els miradors dels penya-segats. Prioritzeu sortir puntualment cap a Sydney.', map: ['Green Patch', mapsSearch('Green Patch, Booderee National Park, NSW')], extra: [['Cape St George Lighthouse · alternativa', mapsSearch('Cape St George Lighthouse, Booderee National Park, NSW')]] },
  { time: '15:30–16:00', title: 'Retorn cap a Sydney Airport', body: 'Inici del trajecte de tornada: aproximadament 185 km i 2 h 20 min sense trànsit. La devolució del vehicle és abans de les 20:00; sortiu amb marge per possibles retencions i per completar el retorn del cotxe.', map: ['Sydney Airport', mapsSearch('Sydney Airport')], route: ['Booderee → Sydney Airport', mapsDirections('Green Patch, Booderee National Park, NSW', 'Sydney Airport')] },
];

function Timeline({ day, items }: { day: string; items: TimelineEntry[] }) {
  return <section className="day-block"><h3 className="day-label">{day}</h3><div className="timeline">{items.map((item, i) =>
    <div className="timeline-item" key={`${day}-${item.title}`} data-testid={`timeline-item-${day.toLowerCase().replaceAll(' ', '-')}-${i}`}>
      <div className="time">{item.time}</div><div className="timeline-copy"><h4>{item.title}</h4><p>{item.body}</p>
        {item.map && <MapLink label={`Mapa · ${item.map[0]}`} href={item.map[1]} />}
        {item.extra?.map(([label, href]) => <MapLink key={label} label={`Mapa · ${label}`} href={href} />)}
        {item.route && <MapLink label={`Ruta · ${item.route[0]}`} href={item.route[1]} />}
      </div>
    </div>)}</div></section>;
}
function JervisItinerary() {
  return <div className="content-panel" key="jervis-Itinerari">
    <div className="intro-row"><div><div className="eyebrow">1–2 de gener · horaris orientatius</div><h2 className="panel-title">La badia, en dues jornades</h2></div><span className="badge">Sydney · 183 km</span></div>
    <div className="content-grid">
      <Card title="Itinerari" icon={<Route size={16} />}>
        <div className="timeline"><Timeline day="Divendres 1 de gener" items={JERVIS_DAY1} /><Timeline day="Dissabte 2 de gener" items={JERVIS_DAY2} /></div>
      </Card>
      <div className="stack">
        <RouteOverview />
        <JervisPlaceLinks />
        <Card title="Entrada i seguretat" icon={<Compass size={16} />}>
          <div className="detail-list">
            <Detail label="Passi d’un dia · vehicle" value="20 AUD" />
            <Detail label="Compra" value="Online abans d’arribar" />
            <Detail label="Accés" value="Comproveu avisos i aforament" />
          </div>
          <MapLink label="Comprar el passi · Booderee" href="https://booderee.gov.au/plan/park-passes-permits/" />
          <div className="notice" style={{ marginTop: 12 }}><p>La web del parc indica que l’estació d’entrada està tancada: compreu el passi online i porteu-lo preparat per mostrar-lo al vehicle.</p></div>
          <div className="notice caution" style={{ marginTop: 10 }}><p><strong>Avís de fauna H5:</strong> no toqueu ocells ni altres animals malalts o morts, manteniu la distància i aviseu un ranger si en veieu diversos. No alimenteu els cangurs ni els wallabies.</p></div>
          <div className="notice" style={{ marginTop: 10 }}><p>Les platges no tenen servei de socorrisme. Consulteu l’estat del mar, les marees, els senyals i els avisos de tancament abans de nedar o fer snorkel. En període de vacances, reserveu temps extra per al trànsit dins del parc.</p></div>
          <MapLink label="Avisos actualitzats · Booderee" href="https://booderee.gov.au/news/" />
        </Card>
      </div>
    </div>
  </div>;
}

type ActivityEntry = { n: string; title: string; body: string; links?: [string, string][] };
function ActivityDay({ day, entries }: { day: string; entries: ActivityEntry[] }) {
  return <section className="day-block">
    <h3 className="day-label">{day}</h3>
    {entries.map(entry => <div className="activity-row" key={entry.n + entry.title}>
      <span className="activity-number">{entry.n}</span>
      <div>
        <h4>{entry.title}</h4>
        <p>{entry.body}</p>
        {entry.links?.map(([label, href]) => <MapLink key={label} label={label} href={href} />)}
      </div>
    </div>)}
  </section>;
}
function JervisActivities() {
  const day1: ActivityEntry[] = [
    { n: '01', title: 'Bald Hill Lookout · panoràmica de l’Illawarra', body: 'Atureu-vos al mirador de Stanwell Tops per contemplar la costa des de dalt dels penya-segats. Bald Hill també és conegut pels vols en parapent: si el vent acompanya, podreu veure pilots enlairant-se. És una parada curta i molt fotogènica abans de continuar cap al pont.', links: [['Mapa · Bald Hill Lookout', mapsSearch('Bald Hill Lookout, Stanwell Tops NSW')]] },
    { n: '02', title: 'Sea Cliff Bridge · caminar sobre el mar', body: 'Creueu el pont per Lawrence Hargrave Drive i aparqueu en un espai habilitat per caminar pel pas de vianants. El pont descriu una corba sobre l’oceà, sota els penya-segats. Reserveu uns 30–45 minuts per passejar, observar les onades i fer fotografies. No us atureu a la calçada ni aparqueu al voral.', links: [['Mapa · Sea Cliff Bridge', mapsSearch('Sea Cliff Bridge, Clifton NSW')], ['Ruta amb les dues parades · Google Maps', 'https://www.google.com/maps/dir/?api=1&origin=Sydney+Airport&destination=Greenfield+Beach+Vincentia&waypoints=Bald+Hill+Lookout%7CSea+Cliff+Bridge&travelmode=driving']] },
    { n: '03', title: 'Greenfield Beach · primer bany', body: 'En arribar a Jervis Bay, feu una primera parada a la platja de Vincentia. Sorra blanca, aigua turquesa i vegetació al voltant. Si el temps de carretera s’ha allargat, convertiu aquesta parada en una visita breu abans de començar la caminada.', links: [['Mapa · Greenfield Beach', mapsSearch('Greenfield Beach, Jervis Bay, NSW')]] },
    { n: '04', title: 'White Sands Walk + Scribbly Gum Track', body: 'Circuit circular d’uns 2,5 km i 1–1,5 hores, de dificultat moderada (Grade 3). El recorregut combina bosc costaner, vegetació autòctona, miradors i platges de sorra blanca; permet descobrir trams de costa com Chinamans Beach. Feu-lo a un ritme còmode i porteu aigua, especialment amb la calor de gener.', links: [['Mapa · White Sands Walk', mapsSearch('White Sands Walk, Jervis Bay, NSW')], ['Mapa · Chinamans Beach', mapsSearch('Chinamans Beach, Jervis Bay, NSW')]] },
    { n: '05', title: 'Hyams Beach · bany, pícnic i passeig', body: 'Dediqueu-hi aproximadament 1,5–2 hores per gaudir de la sorra extraordinàriament blanca, nedar si les condicions són bones, fer fotografies i dinar de pícnic a la platja. Porteu el menjar preparat per no dependre d’establiments oberts el dia de Cap d’Any.', links: [['Mapa · Hyams Beach', mapsSearch('Hyams Beach, NSW, Australia')]] },
    { n: '06', title: 'Tarda a Chinamans Beach o Greenfield Beach', body: 'Trieu on passar l’última estona de platja segons el temps disponible, el vent, l’onatge i la visibilitat. Podeu relaxar-vos, fer un altre bany o provar una sessió curta de snorkel si el mar acompanya.', links: [['Mapa · Chinamans Beach', mapsSearch('Chinamans Beach, Jervis Bay, NSW')], ['Mapa · Greenfield Beach', mapsSearch('Greenfield Beach, Jervis Bay, NSW')]] },
    { n: '07', title: 'Huskisson · waterfront i sopar', body: 'Passegeu pel front marítim i pel centre del poble, descobriu l’ambient del port i acabeu el dia sopant. Reviseu els horaris dels establiments perquè és l’1 de gener i alguns negocis poden tenir horaris festius.', links: [['Mapa · Huskisson waterfront', mapsSearch('Huskisson waterfront, NSW, Australia')]] },
  ];
  const day2: ActivityEntry[] = [
    { n: '01', title: 'Green Patch: cangurs i fauna australiana', body: 'Passeig tranquil per la platja i la zona de vegetació per intentar veure cangurs, wallabies i ocells autòctons. Observeu-los sense alimentar-los ni acostar-vos-hi massa. Tingueu present l’avís H5: no toqueu animals malalts o morts.', links: [['Mapa · Green Patch', mapsSearch('Green Patch, Booderee National Park, NSW')]] },
    { n: '02', title: 'Murrays Beach: snorkel i Bowen Island', body: 'Sessió d’uns 90 minuts per nedar i observar peixos i vida marina, especialment a prop de les plataformes rocoses. La badia mira cap a Bowen Island i pot oferir aigües transparents; la visibilitat real dependrà del vent i de l’estat del mar.', links: [['Mapa · Murrays Beach', mapsSearch('Murrays Beach, Booderee National Park, NSW')], ['Guia oficial · snorkel a Booderee', 'https://booderee.gov.au/things-do/activities/diving-snorkelling/']] },
    { n: '03', title: 'Governors Head Lookout: caminada panoràmica', body: 'Caminada fàcil de 2,2 km totals (1,1 km per trajecte), aproximadament 40–50 minuts. El mirador ofereix vistes de Bowen Island, la costa i les aigües de Jervis Bay.', links: [['Mapa · Governors Head Lookout', mapsSearch('Governors Head Lookout, Booderee National Park, NSW')], ['Ruta oficial · Murrays Beach walks', 'https://booderee.gov.au/things-do/walks/murrays-beach-walks/']] },
    { n: '04', title: 'Scottish Rocks i Hole in the Wall', body: 'Exploreu aquesta zona de costa a prop de Green Patch. Scottish Rocks és un dels punts destacats de snorkel, amb plataformes rocoses i possibilitat d’observar peixos, dracs de mar, estrelles de mar i rajades. Hole in the Wall és una petita platja semicircular, a uns 400 m del pàrquing, amb racons per nedar o fer snorkel si el mar és segur.', links: [['Mapa · Scottish Rocks', mapsSearch('Scottish Rocks Beach, Booderee National Park, NSW')], ['Mapa · Hole in the Wall', mapsSearch('Hole in the Wall, Booderee National Park, NSW')], ['Guia oficial · Green Patch, Scottish Rocks i Hole in the Wall', 'https://booderee.gov.au/things-do/visit/beaches/green-patch-beach/']] },
    { n: '05', title: 'Pícnic i última estona a Green Patch', body: 'Dinar i descans a la zona de pícnic, seguida d’un últim bany o passeig. Si aneu bé de temps, podeu substituir part d’aquesta estona per la visita opcional a les ruïnes de Cape St George Lighthouse i els seus penya-segats.', links: [['Mapa · Green Patch', mapsSearch('Green Patch, Booderee National Park, NSW')], ['Mapa · Cape St George Lighthouse', mapsSearch('Cape St George Lighthouse, Booderee National Park, NSW')], ['Informació oficial · Cape St George Lighthouse', 'https://booderee.gov.au/things-do/visit/cape-st-george-lighthouse/']] },
  ];
  return <div className="content-panel" key="jervis-Activitats">
    <div className="intro-row"><div><div className="eyebrow">Platges, caminades, snorkel i ruta costanera</div><h2 className="panel-title">Les experiències, dia a dia</h2></div><span className="badge">Dues jornades</span></div>
    <div className="content-grid">
      <Card title="Activitats" icon={<Waves size={16} />}>
        <ActivityDay day="Divendres 1 de gener · Grand Pacific Drive i Jervis Bay" entries={day1} />
        <ActivityDay day="Dissabte 2 de gener · Booderee" entries={day2} />
      </Card>
      <div className="stack">
        <RouteOverview />
        <JervisPlaceLinks />
      </div>
    </div>
  </div>;
}

function PortAccommodation() {
  return <div className="content-panel" key="port-Allotjament">
    <div className="intro-row"><div><div className="eyebrow">Estada a Port Stephens</div><h2 className="panel-title">Un lloc per fer base</h2></div><span className="badge">Seleccionat / reservat</span></div>
    <div className="content-grid">
      <Card title="Allotjament" icon={<Moon size={16} />}>
        <p style={{ fontSize: 13, lineHeight: 1.6, color: '#657267', margin: '0 0 15px' }}>Port Stephens Motel, allotjament seleccionat i reservat.</p>
        <div className="detail-list"><Detail label="Allotjament" value="Port Stephens Motel" testId="text-port-motel" /><Detail label="Estat" value="Seleccionat i reservat" /></div>
        <MapLink label="Web oficial · Port Stephens Motel" href="https://www.psmotel.com/" />
        <MapLink label="Adreça i mapa · 44 Magnus Street, Nelson Bay" href={mapsSearch('44 Magnus Street, Nelson Bay NSW 2315')} />
      </Card>
      <ReservesPort />
    </div>
  </div>;
}
function ReservesPort() {
  return <Card title="Reserves i pendents" icon={<Compass size={16} />}>
    <div className="detail-list">
      <Detail label="Allotjament" value="Port Stephens Motel · reservat" testId="text-port-booking-status" />
      <Detail label="Transport d’anada i tornada" value="Per confirmar" testId="text-port-transport-status" />
    </div>
  </Card>;
}

type PortEntry = { n: string; title: string; body: string; link: [string, string] };
const PORT_DAY1: PortEntry[] = [
  { n: '01', title: 'Tomaree Head Summit Walk', body: 'Prioritat del viatge. Proposta per començar el dia amb la caminada; confirmeu condicions abans de sortir.', link: ['Tomaree Head Summit Walk', mapsSearch('Tomaree Head Summit Walk, NSW')] },
  { n: '02', title: 'Passeig marítim de Nelson Bay', body: 'Proposta per passejar per la zona del passeig i la vora de l’aigua.', link: ['Nelson Bay waterfront / promenade', mapsSearch('Nelson Bay waterfront promenade, NSW')] },
];
const PORT_DAY2: PortEntry[] = [
  { n: '03', title: 'Fly Point Aquatic Reserve', body: 'Proposta per fer snorkel si les condicions del mar ho permeten.', link: ['Fly Point Aquatic Reserve', mapsSearch('Fly Point Aquatic Reserve, Nelson Bay, NSW')] },
  { n: '04', title: 'Passeig per la costa', body: 'Proposta d’estona tranquil·la a Nelson Bay abans de tornar.', link: ['Nelson Bay waterfront / promenade', mapsSearch('Nelson Bay waterfront promenade, NSW')] },
];
function PortItinerary() {
  return <div className="content-panel" key="port-Itinerari">
    <div className="intro-row"><div><div className="eyebrow">22–23 de gener · sense horaris fixats</div><h2 className="panel-title">Dues jornades a la costa</h2></div><span className="badge warm">Proposta · no confirmada</span></div>
    <div className="content-grid">
      <Card title="Itinerari" icon={<Route size={16} />}>
        <div className="notice" style={{ marginBottom: 16 }}><p><strong>Proposta · no confirmada.</strong> L’ordre és orientatiu; no s’han compartit horaris ni reserves d’activitats.</p></div>
        <PortProposal day="Dia 1 · proposta" entries={PORT_DAY1} />
        <PortProposal day="Dia 2 · proposta" entries={PORT_DAY2} />
      </Card>
      <div className="stack">
        <RouteOverviewPort />
        <PortPlaceLinks />
      </div>
    </div>
  </div>;
}
function PortProposal({ day, entries }: { day: string; entries: PortEntry[] }) {
  return <div className="day-block"><h3 className="day-label">{day}</h3>{entries.map(entry => <div className="activity-row" key={entry.title}><span className="activity-number">{entry.n}</span><div><h4>{entry.title}</h4><p>{entry.body}</p><MapLink label={`Mapa · ${entry.link[0]}`} href={entry.link[1]} /></div></div>)}</div>;
}
function RouteOverviewPort() {
  const places: MapPlace[] = [
    { name: 'Port Stephens Motel', lat: -32.718805, lng: 152.14999 },
    { name: 'Tomaree Head Summit', lat: -32.71817, lng: 152.18292 },
    { name: 'Nelson Bay', lat: -32.7218, lng: 152.1432 },
    { name: 'Fly Point Aquatic Reserve', lat: -32.71432, lng: 152.15133 },
  ];
  return <Card title="Mapa de l’itinerari" icon={<MapPin size={16} />} className="route-card">
    <RealRouteMap places={places} center={[-32.72, 152.151]} zoom={14} />
    <p className="route-caption">Mapa real de Port Stephens · allotjament i punts d’interès</p>
  </Card>;
}
function PortPlaceLinks() {
  return <Card title="Llocs i enllaços" icon={<MapPin size={16} />}>
    <div className="link-list">
      <MapLink label="Port Stephens Motel · web oficial" href="https://www.psmotel.com/" />
      <MapLink label="Port Stephens Motel · mapa" href={mapsSearch('44 Magnus Street, Nelson Bay NSW 2315')} />
      <MapLink label="Tomaree Head Summit Walk · mapa" href={mapsSearch('Tomaree Head Summit Walk, NSW')} />
      <MapLink label="Informació oficial · Tomaree Head Summit Walk" href="https://www.nationalparks.nsw.gov.au/things-to-do/walking-tracks/tomaree-head-summit-walk" />
      <MapLink label="Fly Point Aquatic Reserve · mapa" href={mapsSearch('Fly Point Aquatic Reserve, Nelson Bay, NSW')} />
      <MapLink label="Informació oficial · Fly Point Aquatic Reserve" href="https://www.portstephens.nsw.gov.au/community/community-venues/parks-and-reserves/fly-point-aquatic-reserve" />
      <MapLink label="Nelson Bay waterfront" href={mapsSearch('Nelson Bay waterfront promenade, NSW')} />
    </div>
  </Card>;
}

function PortActivities() {
  const day1: ActivityEntry[] = [
    { n: '01', title: 'Tomaree Head Summit Walk', body: 'La caminada protagonista del cap de setmana. Pugeu fins al mirador del cim per gaudir de les vistes sobre Port Stephens, la costa i l’oceà. És una activitat que convé fer amb calçat adequat, aigua i evitant les hores de més calor. La proposta queda subjecta a les condicions del dia.', links: [['Mapa · Tomaree Head Summit Walk', mapsSearch('Tomaree Head Summit Walk, NSW')], ['Ruta oficial · NSW National Parks', 'https://www.nationalparks.nsw.gov.au/things-to-do/walking-tracks/tomaree-head-summit-walk']] },
    { n: '02', title: 'Passeig marítim de Nelson Bay', body: 'Després de la caminada, passegeu pel waterfront, la marina i el centre de Nelson Bay. És una opció més tranquil·la per dinar, prendre alguna cosa i gaudir de la badia.', links: [['Mapa · Nelson Bay waterfront', mapsSearch('Nelson Bay waterfront promenade, NSW')]] },
  ];
  const day2: ActivityEntry[] = [
    { n: '01', title: 'Fly Point Aquatic Reserve · snorkel', body: 'Sessió de snorkel a la reserva marina de Nelson Bay per observar la vida submarina des de la costa. La visita depèn de la visibilitat, el vent i l’onatge; reviseu les condicions i respecteu les zones protegides.', links: [['Mapa · Fly Point Aquatic Reserve', mapsSearch('Fly Point Aquatic Reserve, Nelson Bay, NSW')], ['Informació oficial · Fly Point', 'https://www.portstephens.nsw.gov.au/community/community-venues/parks-and-reserves/fly-point-aquatic-reserve']] },
    { n: '02', title: 'Passeig per la costa de Nelson Bay', body: 'Acabeu el cap de setmana amb una passejada vora l’aigua i temps lliure al voltant de Nelson Bay abans de tornar. Horaris i transport encara per confirmar.', links: [['Mapa · Nelson Bay waterfront', mapsSearch('Nelson Bay waterfront promenade, NSW')]] },
  ];
  return <div className="content-panel" key="port-Activitats">
    <div className="intro-row"><div><div className="eyebrow">Mar i vistes</div><h2 className="panel-title">Les experiències, dia a dia</h2></div><span className="badge warm">Propostes</span></div>
    <div className="content-grid">
      <Card title="Activitats" icon={<Waves size={16} />}>
        <ActivityDay day="Dia 1 · caminada i Nelson Bay" entries={day1} />
        <ActivityDay day="Dia 2 · snorkel i costa" entries={day2} />
      </Card>
      <PortPlaceLinks />
    </div>
  </div>;
}

function PortTransport() {
  return <div className="content-panel" key="port-Transport">
    <div className="intro-row"><div><div className="eyebrow">Anada, tornada i mobilitat local</div><h2 className="panel-title">Com ens desplacem</h2></div><span className="badge warm">Pendent de confirmar</span></div>
    <div className="content-grid">
      <Card title="Transport" icon={<CarFront size={16} />}>
        <div className="detail-list">
          <Detail label="Transport d’anada i tornada" value="Per confirmar" />
          <Detail label="Desplaçaments locals" value="Per planificar" />
        </div>
      </Card>
      <Card title="Llocs i trajectes" icon={<MapPin size={16} />}>
        <div className="link-list">
          <MapLink label="Port Stephens Motel" href={mapsSearch('44 Magnus Street, Nelson Bay NSW 2315')} />
          <MapLink label="Nelson Bay waterfront" href={mapsSearch('Nelson Bay waterfront promenade, NSW')} />
          <MapLink label="Tomaree Head Summit Walk" href={mapsSearch('Tomaree Head Summit Walk, NSW')} />
          <MapLink label="Fly Point Aquatic Reserve" href={mapsSearch('Fly Point Aquatic Reserve, Nelson Bay, NSW')} />
        </div>
      </Card>
    </div>
  </div>;
}

function PhuketAccommodation() {
  return <div className="content-panel" key="phuket-Allotjament">
    <div className="intro-row"><div><div className="eyebrow">Estada a Phuket</div><h2 className="panel-title">Allotjament per decidir</h2></div><span className="badge warm">Sense reserves confirmades</span></div>
    <div className="content-grid">
      <Card title="Allotjament" icon={<Moon size={16} />}>
        <p style={{ fontSize: 13, lineHeight: 1.6, color: '#657267', margin: '0 0 12px' }}>Encara no s’ha triat cap hotel ni allotjament.</p>
        <div className="detail-list"><Detail label="Estat" value="Per decidir" /></div>
      </Card>
      <Card title="Reserves i pendents" icon={<Compass size={16} />}>
        <div className="detail-list">
          <Detail label="Vols" value="Sense reserva confirmada" />
          <Detail label="Allotjament" value="Per decidir" />
          <Detail label="Transport local" value="Per planificar" />
        </div>
      </Card>
    </div>
  </div>;
}
function PhuketTransport() {
  return <div className="content-panel" key="phuket-Transport">
    <div className="intro-row"><div><div className="eyebrow">Arribada i desplaçaments</div><h2 className="panel-title">Com ens desplacem</h2></div><span className="badge warm">Encara obert</span></div>
    <div className="content-grid">
      <Card title="Transport" icon={<CarFront size={16} />}>
        <div className="detail-list">
          <Detail label="Vols" value="No reservats" />
          <Detail label="Transport local" value="Per planificar" />
        </div>
      </Card>
      <Card title="Llocs i trajectes" icon={<MapPin size={16} />}>
        <div className="link-list">
          <MapLink label="Phuket International Airport" href={mapsSearch('Phuket International Airport, Thailand')} />
          <MapLink label="Phuket" href={mapsSearch('Phuket, Thailand')} />
        </div>
      </Card>
    </div>
  </div>;
}
function PhuketMap() {
  const places: MapPlace[] = [{ name: 'Phuket', lat: 7.9519, lng: 98.3381 }];
  return <Card title="Mapa de l’itinerari" icon={<MapPin size={16} />} className="route-card">
    <RealRouteMap places={places} center={[7.9519, 98.3381]} zoom={9} />
    <p className="route-caption">Mapa general de Phuket · itinerari encara per definir</p>
  </Card>;
}
function PhuketPlaceLinks() {
  return <Card title="Llocs i enllaços" icon={<MapPin size={16} />}>
    <div className="link-list">
      <MapLink label="Phuket · mapa" href={mapsSearch('Phuket, Thailand')} />
      <MapLink label="Phuket International Airport" href={mapsSearch('Phuket International Airport, Thailand')} />
    </div>
  </Card>;
}
function PhuketItinerary() {
  return <div className="content-panel" key="phuket-Itinerari">
    <div className="intro-row"><div><div className="eyebrow">17 de febrer–1 de març</div><h2 className="panel-title">Primer, imaginar el viatge</h2></div><span className="badge warm">Idea de viatge</span></div>
    <div className="content-grid">
      <Card title="Itinerari" icon={<Route size={16} />}>
        <div className="notice caution"><Compass size={18} /><p><strong>Idea de viatge · sense reserves confirmades.</strong> Encara no hi ha itinerari dia a dia: el viatge és per planificar.</p></div>
        <div className="detail-list" style={{ marginTop: 16 }}>
          <Detail label="Vols" value="No reservats" testId="text-phuket-flights" />
          <Detail label="Allotjament" value="Per decidir" testId="text-phuket-stay" />
          <Detail label="Transport local" value="Per planificar" testId="text-phuket-local-transport" />
        </div>
      </Card>
      <div className="stack">
        <PhuketMap />
        <PhuketPlaceLinks />
      </div>
    </div>
  </div>;
}
function PhuketActivities() {
  return <div className="content-panel" key="phuket-Activitats">
    <div className="intro-row"><div><div className="eyebrow">Phuket · Tailàndia</div><h2 className="panel-title">Les experiències, dia a dia</h2></div><span className="badge warm">Per planificar</span></div>
    <div className="content-grid">
      <Card title="Activitats" icon={<Waves size={16} />}>
        <div className="day-block">
          <h3 className="day-label">Distribució per dies pendent</h3>
          <p style={{ fontSize: 13, lineHeight: 1.65, color: '#657267', margin: '0 0 12px' }}>Encara no hem definit les activitats ni l’itinerari de Phuket. Quan tanquem els plans, les activitats quedaran agrupades per dia, amb una descripció i els enllaços de cada lloc.</p>
        </div>
      </Card>
      <PhuketPlaceLinks />
    </div>
  </div>;
}

function contentFor(trip: TripId, section: Section) {
  if (trip === 'jervis') {
    if (section === 'Allotjament') return <JervisAccommodation />;
    if (section === 'Transport') return <JervisTransport />;
    if (section === 'Itinerari') return <JervisItinerary />;
    return <JervisActivities />;
  }
  if (trip === 'port') {
    if (section === 'Allotjament') return <PortAccommodation />;
    if (section === 'Transport') return <PortTransport />;
    if (section === 'Itinerari') return <PortItinerary />;
    return <PortActivities />;
  }
  if (section === 'Allotjament') return <PhuketAccommodation />;
  if (section === 'Transport') return <PhuketTransport />;
  if (section === 'Itinerari') return <PhuketItinerary />;
  return <PhuketActivities />;
}

function App() {
  const [tripId, setTripId] = useState<TripId>('jervis');
  const [section, setSection] = useState<Section>('Itinerari');
  const selectedTrip = TRIPS.find(trip => trip.id === tripId) ?? TRIPS[0];
  function selectTrip(id: TripId) {
    setTripId(id);
    setSection('Allotjament');
  }
  return <div className="app-shell">
    <header className="masthead">
      <div className="page-width">
        <div className="brand-line">
          <span className="brand-mark"><Compass size={19} strokeWidth={1.4} aria-hidden="true" /></span>
          <span className="brand-name">Quadern de ruta · família</span>
        </div>
        <h1>Escapades<br />Abril i Oriol</h1>
        <div className="masthead-hero">
          <div className="masthead-copy">
            <p className="masthead-intro">Un petit quadern per tenir a mà els llocs, els trajectes i les idees d’aquests viatges.</p>
            <div className="updated" data-testid="text-last-updated">{UPDATED}</div>
          </div>
          <div className="masthead-couple" role="img" aria-label="Il·lustració d’Abril i Oriol">
            <img src="/escapades-oriol-abril/Retrat gravat amb samarretes llises (1).png" alt="" decoding="async" />
          </div>
        </div>
        <div className="trip-switcher" role="tablist" aria-label="Tria un viatge">
          {TRIPS.map(trip => <button key={trip.id} className="trip-tab" type="button" role="tab" id={`trip-tab-${trip.id}`} aria-controls="trip-panel" aria-selected={tripId === trip.id} data-testid={`tab-trip-${trip.id}`} onClick={() => selectTrip(trip.id)}>
            {trip.name}<span>{trip.eyebrow}</span>
          </button>)}
        </div>
      </div>
    </header>
    <main className="page-width main" id="trip-panel" role="tabpanel" aria-labelledby={`trip-tab-${tripId}`} data-testid={`panel-trip-${tripId}`}>
      <div className="trip-heading">
        <div><h2 data-testid={`text-trip-title-${tripId}`}>{selectedTrip.name}</h2><p className="trip-subtitle" data-testid={`text-trip-subtitle-${tripId}`}>{selectedTrip.subtitle}</p></div>
        <div className="trip-kicker">{selectedTrip.state}</div>
      </div>
      <div className="section-tabs" role="tablist" aria-label={`${selectedTrip.name}: seccions`}>
        {SECTIONS.map(item => <button key={item} type="button" role="tab" className="section-tab" id={`section-tab-${tripId}-${item}`} aria-controls={`section-panel-${tripId}`} aria-selected={section === item} data-testid={`tab-section-${tripId}-${item.toLowerCase()}`} onClick={() => setSection(item)}>{item}</button>)}
      </div>
      <div id={`section-panel-${tripId}`} role="tabpanel" aria-labelledby={`section-tab-${tripId}-${section}`} data-testid={`panel-section-${tripId}-${section.toLowerCase()}`}>
        {contentFor(tripId, section)}
      </div>
      <footer className="footer-note"><span className="footer-mark">Abril + Oriol</span><span>{UPDATED}</span></footer>
    </main>
  </div>;
}

export default App;
