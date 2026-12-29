import { useEffect, useRef, useState, type ReactNode } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { CarFront, Compass, ExternalLink, MapPin, Moon, Route, TentTree, Waves } from 'lucide-react';

type TripId = 'jervis' | 'port' | 'phuket';
type Section = 'Allotjament' | 'Transport' | 'Itinerari' | 'Activitats';
const UPDATED = 'Actualitzat a 29 de desembre de 2026';
const SECTIONS: Section[] = ['Allotjament', 'Transport', 'Itinerari', 'Activitats'];
const TRIPS: { id: TripId; name: string; eyebrow: string; subtitle: string; state: string }[] = [
  { id: 'jervis', name: 'Jervis Bay', eyebrow: 'Austràlia · escapada curta', subtitle: '1–2 de gener de 2027 · Jervis Bay · Oriol i Abril', state: 'Dues jornades · una nit' },
  { id: 'port', name: 'Port Stephens', eyebrow: 'Austràlia · cap de setmana', subtitle: '22–23 de gener de 2027 · Port Stephens · Oriol, Abril i Laia', state: 'Dues jornades' },
  { id: 'phuket', name: 'Phuket', eyebrow: 'Tailàndia · viatge llarg', subtitle: '17 de febrer–1 de març de 2027 · Phuket, Tailàndia · Oriol i Abril', state: 'Idea per planificar' },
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
    { name: 'Greenfield Beach', lat: -35.0942, lng: 150.6962 },
    { name: 'Hyams Beach', lat: -35.1017, lng: 150.6935 },
    { name: 'Green Patch', lat: -35.1394, lng: 150.7061 },
    { name: 'Murrays Beach', lat: -35.1558, lng: 150.6945 },
    { name: 'Governors Head Lookout', lat: -35.1594, lng: 150.6968 },
    { name: 'Cape St George Lighthouse', lat: -35.1724, lng: 150.6948 },
  ];
  return <Card title="Mapa de l’itinerari" icon={<MapPin size={16} />} className="route-card">
    <RealRouteMap places={places} center={[-35.105, 150.695]} zoom={12} />
    <p className="route-caption">Mapa real de Jervis Bay · punts d’interès de les dues jornades</p>
  </Card>;
}
function JervisPlaceLinks() {
  return <Card title="Llocs i enllaços" icon={<MapPin size={16} />}>
    <div className="link-list">
      <MapLink label="Huskisson" href={mapsSearch('Huskisson, NSW, Australia')} />
      <MapLink label="Greenfield Beach" href={mapsSearch('Greenfield Beach, Jervis Bay, NSW')} />
      <MapLink label="White Sands Walk" href={mapsSearch('White Sands Walk, Jervis Bay, NSW')} />
      <MapLink label="Hyams Beach" href={mapsSearch('Hyams Beach, NSW, Australia')} />
      <MapLink label="Chinamans Beach" href={mapsSearch('Chinamans Beach, Jervis Bay, NSW')} />
      <MapLink label="Green Patch" href={mapsSearch('Green Patch, Booderee National Park, NSW')} />
      <MapLink label="Murrays Beach" href={mapsSearch('Murrays Beach, Booderee National Park, NSW')} />
      <MapLink label="Governors Head Lookout" href={mapsSearch('Governors Head Lookout, Booderee National Park, NSW')} />
      <MapLink label="Cape St George Lighthouse" href={mapsSearch('Cape St George Lighthouse, Booderee National Park, NSW')} />
      <MapLink label="Passis i taxes · NSW National Parks" href="https://www.nationalparks.nsw.gov.au/passes-and-fees/park-passes" />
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
  { time: '07:00', title: 'Recollida del cotxe', body: 'Sydney Airport. Sortida cap a Huskisson; aproximadament 183 km / 2 h 20 min sense trànsit. Compteu amb temps extra per Cap d’Any.', map: ['Sydney Airport', mapsSearch('Sydney Airport')], route: ['Sydney → Huskisson', mapsDirections('Sydney Airport', 'Huskisson, NSW, Australia')] },
  { time: '10:00', title: 'Passeig per Huskisson', body: 'Passeig, cafè i port.', map: ['Huskisson', mapsSearch('Huskisson, NSW, Australia')] },
  { time: '11:30', title: 'Greenfield Beach i White Sands Walk', body: 'White Sands Walk + Scribbly Gum Track: circuit de 2,5 km, 30–90 min, grau 3.', map: ['Greenfield Beach', mapsSearch('Greenfield Beach, Jervis Bay, NSW')], extra: [['White Sands Walk', mapsSearch('White Sands Walk, Jervis Bay, NSW')]] },
  { time: '13:00', title: 'Hyams Beach', body: 'Dinar i bany, si les condicions acompanyen.', map: ['Hyams Beach', mapsSearch('Hyams Beach, NSW, Australia')] },
  { time: '15:00', title: 'Estona d’snorkel', body: 'Greenfield Beach o Chinamans Beach, segons l’estat del mar.', map: ['Chinamans Beach', mapsSearch('Chinamans Beach, Jervis Bay, NSW')], extra: [['Greenfield Beach', mapsSearch('Greenfield Beach, Jervis Bay, NSW')]] },
  { time: '18:00', title: 'Sopar a Huskisson', body: 'Sopar i passeig pel passeig marítim.', map: ['Huskisson', mapsSearch('Huskisson, NSW, Australia')] },
];
const JERVIS_DAY2: TimelineEntry[] = [
  { time: '07:00', title: 'Sortida de Huskisson', body: 'Cap a Green Patch, dins el parc nacional.', map: ['Green Patch', mapsSearch('Green Patch, Booderee National Park, NSW')] },
  { time: '07:30', title: 'Green Patch', body: 'Passeig tranquil per mirar de veure cangurs i wallabies.', map: ['Green Patch', mapsSearch('Green Patch, Booderee National Park, NSW')] },
  { time: '09:00', title: 'Murrays Beach', body: 'Snorkel durant 1,5–2 h, si les condicions ho permeten.', map: ['Murrays Beach', mapsSearch('Murrays Beach, Booderee National Park, NSW')] },
  { time: '11:00', title: 'Governors Head Lookout', body: 'La descripció de la ruta indica aproximadament 1,1 km per trajecte i 40–50 min d’anada i tornada; confirmeu-ho al lloc.', map: ['Governors Head Lookout', mapsSearch('Governors Head Lookout, Booderee National Park, NSW')] },
  { time: '12:00', title: 'Dinar de pícnic', body: 'Pausa per dinar dins el parc.', map: ['Green Patch', mapsSearch('Green Patch, Booderee National Park, NSW')] },
  { time: '13:00', title: 'Cape St George Lighthouse', body: 'Visita al far i voltants.', map: ['Cape St George Lighthouse', mapsSearch('Cape St George Lighthouse, Booderee National Park, NSW')] },
  { time: '15:00', title: 'Tornada a Green Patch', body: 'Temps per recollir-se i preparar la sortida.', map: ['Green Patch', mapsSearch('Green Patch, Booderee National Park, NSW')] },
  { time: '15:30–16:00', title: 'Sortida cap a Sydney', body: 'Retorn del vehicle a Sydney Airport abans de les 20:00.', route: ['Huskisson → Sydney Airport', mapsDirections('Huskisson, NSW, Australia', 'Sydney Airport')], map: ['Sydney Airport', mapsSearch('Sydney Airport')] },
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
        <div className="timeline"><Timeline day="Dia 1" items={JERVIS_DAY1} /><Timeline day="Dia 2" items={JERVIS_DAY2} /></div>
      </Card>
      <div className="stack">
        <RouteOverview />
        <JervisPlaceLinks />
      </div>
    </div>
  </div>;
}

function JervisActivities() {
  return <div className="content-panel" key="jervis-Activitats">
    <div className="intro-row"><div><div className="eyebrow">Aigua, camins i costa</div><h2 className="panel-title">El millor de la badia</h2></div><span className="badge">A l’aire lliure</span></div>
    <div className="content-grid">
      <Card title="Activitats" icon={<Waves size={16} />}>
        <div className="activity-row"><span className="activity-number">01</span><div><h4>White Sands Walk + Scribbly Gum Track</h4><p>Circuit de 2,5 km · 30–90 min · grau 3.</p><MapLink label="Mapa · White Sands Walk" href={mapsSearch('White Sands Walk, Jervis Bay, NSW')} /></div></div>
        <div className="activity-row"><span className="activity-number">02</span><div><h4>Bany i costa</h4><p>Hyams Beach per dinar i bany; snorkel a Greenfield o Chinamans Beach segons el mar.</p><MapLink label="Mapa · Hyams Beach" href={mapsSearch('Hyams Beach, NSW, Australia')} /></div></div>
        <div className="activity-row"><span className="activity-number">03</span><div><h4>Green Patch i Murrays Beach</h4><p>Mirar de veure fauna a Green Patch i fer snorkel a Murrays Beach si les condicions ho permeten.</p><MapLink label="Mapa · Murrays Beach" href={mapsSearch('Murrays Beach, Booderee National Park, NSW')} /></div></div>
      </Card>
      <JervisPlaceLinks />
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

function PortAccommodation() {
  return <div className="content-panel" key="port-Allotjament">
    <div className="intro-row"><div><div className="eyebrow">Estada a Port Stephens</div><h2 className="panel-title">Un lloc per fer base</h2></div><span className="badge">Seleccionat / reservat</span></div>
    <div className="content-grid">
      <Card title="Port Stephens Motel" icon={<Moon size={16} />}>
        <p style={{ fontSize: 13, lineHeight: 1.6, color: '#657267', margin: '0 0 15px' }}>Allotjament seleccionat i reservat, tal com s’ha compartit. No s’hi afegeixen adreça ni detalls de reserva que no consten.</p>
        <div className="detail-list"><Detail label="Allotjament" value="Port Stephens Motel" testId="text-port-motel" /><Detail label="Estat" value="Seleccionat i reservat" /></div>
        <MapLink label="Port Stephens Motel · mapa" href={mapsSearch('Port Stephens Motel, Port Stephens, NSW')} />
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
  return <div className="content-panel" key="port-Activitats">
    <div className="intro-row"><div><div className="eyebrow">Mar i vistes</div><h2 className="panel-title">Tres prioritats, sense presses</h2></div><span className="badge warm">Tot és proposta</span></div>
    <div className="content-grid">
      <Card title="Activitats" icon={<Waves size={16} />}>
        <div className="activity-row"><span className="activity-number">01</span><div><h4>Tomaree Head Summit Walk</h4><p>La caminada prioritària del viatge. Proposta subjecta a condicions i planificació.</p><MapLink label="Mapa · Tomaree Head Summit Walk" href={mapsSearch('Tomaree Head Summit Walk, NSW')} /></div></div>
        <div className="activity-row"><span className="activity-number">02</span><div><h4>Fly Point Aquatic Reserve</h4><p>Snorkel proposat, sempre condicionat a l’estat del mar.</p><MapLink label="Mapa · Fly Point Aquatic Reserve" href={mapsSearch('Fly Point Aquatic Reserve, Nelson Bay, NSW')} /></div></div>
        <div className="activity-row"><span className="activity-number">03</span><div><h4>Passeig marítim de Nelson Bay</h4><p>Una passejada a tocar de l’aigua per completar el cap de setmana.</p><MapLink label="Mapa · Nelson Bay waterfront" href={mapsSearch('Nelson Bay waterfront promenade, NSW')} /></div></div>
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
    <div className="intro-row"><div><div className="eyebrow">Phuket · Tailàndia</div><h2 className="panel-title">El viatge encara per dibuixar</h2></div><span className="badge warm">Sense reserves confirmades</span></div>
    <div className="content-grid">
      <Card title="Activitats" icon={<Waves size={16} />}>
        <p style={{ fontSize: 13, lineHeight: 1.65, color: '#657267', margin: '0 0 15px' }}>Encara no s’han concretat activitats ni un itinerari. El viatge continua pendent de planificació.</p>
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
        <h1>Escapades<br />Oriol i Abril</h1>
        <div className="masthead-hero">
          <div className="masthead-copy">
            <p className="masthead-intro">Un petit quadern per tenir a mà els llocs, els trajectes i les idees d’aquests viatges.</p>
            <div className="updated" data-testid="text-last-updated">{UPDATED}</div>
          </div>
          <div className="masthead-couple" role="img" aria-label="Il·lustració d’Oriol i Abril">
            <img src="/escapades-oriol-abril/masthead-couple.png" alt="" decoding="async" />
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
      <footer className="footer-note"><span className="footer-mark">Oriol + Abril</span><span>{UPDATED}</span></footer>
    </main>
  </div>;
}

export default App;
