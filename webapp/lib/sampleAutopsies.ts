/**
 * Published SAMPLE Run Autopsy artifacts (COMP2-2, Oct 18, 2026) — the
 * webapp mirror of tmp-build/autopsy_sample.py. A real Run Autopsy from
 * a real recorded run of the free sample — the same runs behind the
 * published sample Desk Check reports (lib/sampleReports.ts). Data
 * transcribed from the dated run records in the goal's hidden_files/
 * (see each entry's `record`), replayed against the bank JSON and
 * classified by the shipped missdeck rules (untimed, answered,
 * closed-book desk -> knowledge miss). REGENERABILITY RULE: same
 * recorded answers into the current sample -> same autopsy out; if the
 * sample changes, regenerate from the record in the same build or the
 * artifact comes down. A cert with no recorded run has NO entry here
 * and renders nothing.
 */
import type { CertSlug } from "./types";

export interface SampleAutopsyMiss {
  stem: string;
  domain: string;
  cls: "knowledge";
  yourAnswer: string;
  correctAnswer: string;
  why: string;
  citation: string | null;
}

export interface SampleAutopsy {
  score: number;
  total: number;
  weakest: string;
  runDate: string;
  record: string;
  misses: SampleAutopsyMiss[];
}

export const SAMPLE_AUTOPSIES: Partial<Record<CertSlug, SampleAutopsy>> = {
  "emt": {
    "score": 10,
    "total": 15,
    "weakest": "Scene Size-Up & Safety",
    "runDate": "Oct 18, 2026",
    "record": "Sample Report Run Record - EMT - 2026-10-18.md",
    "misses": [
      {
        "stem": "A 61-year-old man has chest pressure and asks for aspirin. He tells you he has a stomach ulcer and vomited material that looked like coffee grounds this morning. You should:",
        "domain": "Patient Treatment & Transport",
        "cls": "knowledge",
        "yourAnswer": "Give the full aspirin dose anyway; chest pain outranks an ulcer history",
        "correctAnswer": "Withhold the aspirin, contact medical control, and transport — active gastrointestinal bleeding is a reason not to give it",
        "why": "Aspirin earns its place in chest pain by stopping platelet clotting — the same action that can turn an actively bleeding ulcer into a hemorrhage. Coffee-ground vomit this morning is active bleeding until proven otherwise, so the drug is withheld and medical control owns the judgment call (A). A full dose anyway (B) treats the protocol instead of the patient; a half dose (C) splits a difference that does not exist — the bleeding risk is not halved by halving the antiplatelet effect; and ibuprofen (D) is another antiplatelet-class insult to the same stomach lining.",
        "citation": "National EMS Education Standards — Pharmacology; aspirin contraindications."
      },
      {
        "stem": "You find an unresponsive overdose patient who is barely breathing. You begin ventilating him and transport him, though he never agreed to any of it. The legal basis for treating and transporting him is:",
        "domain": "Operations",
        "cls": "knowledge",
        "yourAnswer": "No consent doctrine applies during an emergency",
        "correctAnswer": "Implied consent — a reasonable person in his condition would consent to life-saving care, and the law presumes it",
        "why": "Implied consent exists for exactly this patient: unresponsive or otherwise unable to decide, facing a life threat, where a reasonable person would want the care. Expressed and informed consent (A, B) both require a patient who can communicate a decision — he cannot. And \"no doctrine applies\" (D) is the dangerous version: consent law never switches off in an emergency; implied consent is the mechanism that keeps emergency care lawful.",
        "citation": "National EMS Education Standards — Medical/legal; consent."
      },
      {
        "stem": "Dispatch sends you to a restaurant where six patrons are vomiting and complaining of headache and dizziness, and two staff members say they feel dizzy too. Your size-up should conclude that:",
        "domain": "Scene Size-Up & Safety",
        "cls": "knowledge",
        "yourAnswer": "One patient should be fully assessed inside before anyone is moved",
        "correctAnswer": "This is a multi-patient incident in a possibly contaminated environment — get everyone out to fresh air and request additional resources early",
        "why": "Multiple people with the same sudden symptoms in one enclosed space is an environmental exposure (carbon monoxide is the classic) until proven otherwise — and it is, by definition, more patients than one crew can manage. The size-up decisions are to get people out of the environment and to call the incident's real size early (B), because resources requested late arrive late. Quietly transporting one patient (A) leaves the rest — and the next crew — inside the exposure, and a detailed in-place assessment (C) is time spent breathing it.",
        "citation": "National EMS Education Standards — Scene size-up; incident recognition and resource requests."
      },
      {
        "stem": "You are called to a home for a 58-year-old man who has been coughing up blood for two days. You can see blood on his shirt and on a towel beside him, and he is still coughing as you approach. Before you make patient contact, the most appropriate precaution is to:",
        "domain": "Scene Size-Up & Safety",
        "cls": "knowledge",
        "yourAnswer": "Put on a full hazmat suit, since any blood at a scene is a hazmat incident",
        "correctAnswer": "Put on gloves plus a mask and eye protection, matched to the blood and cough exposure you can already see",
        "why": "Standard precautions are scaled to the exposure you anticipate. Visible blood plus an active cough means splash and droplet exposure to the face, so gloves alone under-protect — and the protection goes on before contact, not after the assessment. A hazmat suit is for chemical hazards, and \"no precautions\" ignores that blood is blood regardless of the call type.",
        "citation": "National EMS Education Standards — Scene size-up; standard precautions."
      },
      {
        "stem": "A motorcyclist struck a car and was thrown about 15 feet. His helmet is cracked, he is complaining of abdominal and left leg pain, and his vital signs are currently stable. Your scene size-up should lead you to:",
        "domain": "Scene Size-Up & Safety",
        "cls": "knowledge",
        "yourAnswer": "Reassure yourself that stable vital signs rule out serious injury at this point",
        "correctAnswer": "Anticipate multisystem internal injury from a significant mechanism, request additional resources, and plan rapid transport to a trauma center",
        "why": "Ejection/being thrown from a motorcycle with a cracked helmet is high-energy transfer — the mechanism itself predicts injuries the first set of vitals will not show. Size-up converts that into action early: resources coming, trauma center chosen, scene time short. Stable vitals in a young trauma patient are compensation, not clearance, and a long on-scene exam spends the golden hour at the curb.",
        "citation": "National EMS Education Standards — Scene size-up; mechanism of injury."
      }
    ]
  },
  "ff1": {
    "score": 10,
    "total": 15,
    "weakest": "Area 3 — Building Construction",
    "runDate": "Oct 18, 2026",
    "record": "Sample Report Run Record - FF-I - 2026-10-18.md",
    "misses": [
      {
        "stem": "Type III (ordinary) construction is characterized by:",
        "domain": "Area 3 — Building Construction",
        "cls": "knowledge",
        "yourAnswer": "A steel frame fully protected with spray-on fireproofing",
        "correctAnswer": "Exterior walls of masonry (noncombustible) with interior structural members, floors, and roof of wood",
        "why": "Ordinary construction is the classic main-street building: brick or block walls that look substantial, hiding combustible wood joists inside — often resting in pockets in the masonry wall, so a floor collapse can pull the wall down with it. The masonry shell is not a promise about the interior.",
        "citation": "NFPA 1010 §6.3 (building construction types)"
      },
      {
        "stem": "A ground ladder is set at the proper climbing angle when the horizontal distance from the building to the ladder butt is approximately:",
        "domain": "Area 5 — Ladders",
        "cls": "knowledge",
        "yourAnswer": "One-half of the ladder's working length",
        "correctAnswer": "One-quarter of the ladder's working length",
        "why": "The quarter-length rule produces the roughly 75-degree climbing angle: steep enough that the ladder won't slide out at the tip, shallow enough that it won't peel away from the wall under a climber's weight. Too flat stresses the beams and invites kick-out; too steep makes climbing unsafe.",
        "citation": "NFPA 1010 §6.3 (ladder placement and climbing angle)"
      },
      {
        "stem": "A reducer is used on the fireground to:",
        "domain": "Area 6 — Hose, Water Supply & Fire Streams",
        "cls": "knowledge",
        "yourAnswer": "Cap and seal a burst section of hose",
        "correctAnswer": "Connect a larger hose line or outlet to a smaller one — reducing the coupling size in the direction of flow",
        "why": "Adapters and reducers are the plumbing adapters of the fireground and are named by what they do to the connection: a reducer steps the connection down (for example, feeding a 1¾-inch line from a 2½-inch outlet), an increaser steps it up, and double-male/double-female adapters (A) simply join couplings of the same thread and opposite or wrong ends. Reaching for the right one is thread-and-direction thinking, not guesswork.",
        "citation": "NFPA 1010 §6.3 (hose appliances — adapters and reducers)"
      },
      {
        "stem": "Attack crews are taught to advance from the unburned side of the structure when conditions allow, because attacking from the unburned side:",
        "domain": "Area 9 — Fire Suppression, Overhaul & Salvage",
        "cls": "knowledge",
        "yourAnswer": "Always makes the hose lay shorter",
        "correctAnswer": "Pushes fire, heat, and steam away from unburned areas and occupants, instead of driving them deeper into the building and toward victims and egress paths",
        "why": "A hose stream is a piston: it moves the fire's products in the direction it is pointed. Advancing from the burned side pushes heat and flame ahead of the crew into rooms not yet involved — possibly onto victims sheltering there and across their way out. From the unburned side, the same stream pushes the fire back into the already-burned area and out. Apparatus position (A) and line length (C) follow the building's geometry, not this rule, and ventilation is coordinated with either approach (D).",
        "citation": "NFPA 1010 §6.3.10 (fire attack — attack positions)"
      },
      {
        "stem": "At a hazardous materials incident, the hot zone is:",
        "domain": "Area 12 — Hazardous Materials Awareness Interface",
        "cls": "knowledge",
        "yourAnswer": "Any area where the temperature is above 100°F",
        "correctAnswer": "The area of actual or likely contamination, where entry is restricted to trained personnel in proper protective equipment — awareness-level responders do not enter it and work from the cold (support) side",
        "why": "Zones turn a hazmat scene into geography everyone can obey: hot (contaminated, suited entry only), warm (the decon corridor — C's description), and cold (clean; command, staging, and the public — D's command post lives there). The awareness firefighter's whole playbook — recognize, isolate, notify — happens in the cold zone, and the hot zone boundary is the line that keeps a recognition-level call from becoming a rescue.",
        "citation": "NFPA 1010 §6.3 (hazmat awareness interface — control zones); NFPA 470 awareness-level competencies"
      }
    ]
  }
};
