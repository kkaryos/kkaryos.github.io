// The web CV. Source: Part 2 of the profile, every entry, without performance values.
import type { Name } from '../components/Logo.astro';
export interface Block { title?: string; text?: string; list?: string[] }
export interface Entry { when: string; title: string; org: string; place?: string; logo?: Name; short: string; more?: Block[]; links?: [string, string][] }
const D = 'https://zenodo.org/records/';
const paper = 'https://arxiv.org/abs/2612.13302';

export const summary = 'Computational physicist completing a PhD at CEA and Université Paris-Saclay. I develop Monte Carlo simulations, automated optimisation workflows and scientific data processing in Python and C++, run on high-performance computing clusters. My background is in physics and nuclear reactor engineering, with experience in scientific software development, uncertainty analysis and applied machine learning.';

export const work: Entry[] = [
  { when: 'Oct 2024 – present', title: 'PhD Researcher, Scientific Computing and Neutron Instrumentation', org: 'Commissariat à l’énergie atomique et aux énergies alternatives (CEA), Laboratoire Léon Brillouin (LLB), DRF/IRAMIS', place: 'Gif-sur-Yvette, France',
    short: 'I design, simulate and optimise FANTASTIC, an indirect-geometry time-of-flight neutron spectrometer for ICONE, a high-current accelerator-driven neutron source.',
    links: [['Project: FANTASTIC', '/projects/fantastic/'], ['Project: background model', '/projects/background-model/'], ['Project: neural network', '/projects/neural-network/']],
    more: [
      { text: '4 October 2024 to present, on a fixed-term contract to 4 October 2027. Full-time, paid. PhD supervisors: Xavier Fabrèges and Victor Balédent.' },
      { text: 'The work covers the full instrument, from neutron extraction at the moderator to detection and reconstruction of S(Q,ω). Its aim is to show that a compact accelerator-driven source can support competitive inelastic neutron spectroscopy.' },
      { list: [
        '<b>Scientific computing:</b> Python workflows for running simulations, numerical analysis and automated data processing.',
        '<b>Data analysis and visualisation:</b> large datasets from simulations and neutron scattering experiments, with NumPy, Pandas, SciPy, Matplotlib and Scipp.',
        '<b>Modelling and simulation:</b> computational models of neutron scattering instruments with the Monte Carlo codes McStas and OpenMC.',
        '<b>Validation and statistics:</b> comparing simulation results with experimental measurements, accounting for statistical uncertainties and evaluating model accuracy.',
        '<b>Machine learning:</b> a U-Net model for resolution deconvolution of neutron scattering data.',
        '<b>Software development:</b> scientific code used by colleagues and automated data processing, with Git (GitHub and GitLab) and Docker.',
        '<b>High-performance computing:</b> Monte Carlo simulations in parallel with MPI on Linux clusters, increasing the number of simulated neutron histories to reduce statistical uncertainty. Experience with Slurm and GPUs.',
        '<b>Research communication:</b> work with researchers and engineers, technical reports, and results presented at international conferences.'] },
      { title: 'FANTASTIC: spectrometer design and digital twin', text: 'Design study based on Monte Carlo simulation, not measured instrument performance.', list: [
        '<b>Digital twin:</b> a Monte Carlo model of the full instrument in McStas, covering the source, guide, choppers, sample, crystal analysers and detectors, extended with OpenMC for background studies.',
        '<b>Automated optimisation:</b> Python and Optuna workflows for constrained multi-parameter optimisation, which generate McStas instruments and compare the resulting configurations.',
        '<b>Neutron guide:</b> a 35 m elliptical guide system, including kinked multichannel sections that block the direct line of sight to the source. I studied coatings, alignment tolerances, beam divergence and construction cost.',
        '<b>Coating cost:</b> optimised the supermirror coating along the guide to reduce expensive high-m sections while keeping its neutron transport close to that of a uniform coating.',
        '<b>Chopper system:</b> positions, frequencies and phases of the pulse-shaping, anti-overlap and bandwidth choppers, with high-flux and high-resolution operating modes.',
        '<b>Thermal neutrons:</b> thermal and bispectral extraction to improve transport at wavelengths below 1 Å.',
        '<b>Secondary spectrometer:</b> an array of 30 PG(002) graphite analysers and 60 ³He detector tubes. I compared focusing, Rowland and mushroom-type geometries, including a vertically segmented Rowland configuration.',
        '<b>Resolution modelling:</b> analytical and numerical models of energy and momentum resolution, including uncertainty propagation and resolution ellipsoids.',
        '<b>Benchmarking:</b> compared the design with BIFROST (ESS), CAMEA (PSI) and HYSPEC (SNS) in simulation.',
        '<b>Method validation:</b> a McStas model of the IN8 triple-axis spectrometer (ILL), to check the simulation method against an established instrument.',
        '<b>Data reconstruction:</b> event-based processing that turns time-of-flight data into S(Q,ω), with constant-energy and constant-Q cuts, UB-matrix calculations, HDF5 data handling and uncertainty propagation.',
        '<b>Demonstration website:</b> an interactive demonstration of the instrument, <a class="link" href="https://fantastic.karyos.eu/">fantastic.karyos.eu</a>.',
        '<b>Dimensions:</b> 37 m from moderator to sample. Sample 2 × 2 cm². 30 analysers of 7 × 3 cm² with 30 arcmin mosaicity, 4° apart over a 120° arc, about 0.868 m from the sample. 60 ³He tubes, 3.8 cm in diameter with an active length of 56 cm.'] },
      { title: 'OpenMC background model of FANTASTIC', text: 'A coupled McStas and OpenMC simulation to predict the detector background of the secondary spectrometer before construction. All results are simulated and have not yet been benchmarked against experiments.', list: [
        '<b>Coupled simulation:</b> neutrons scattered by the sample pass from McStas to OpenMC through the MCPL particle format, so that interactions with structural and shielding materials are included.',
        '<b>Geometry:</b> cryostat, collimator, beryllium filters, graphite analysers, ³He detector tubes, beam stop, air and concrete shielding. I converted the collimator’s CAD model with GEOUNED and built the other components directly in OpenMC.',
        '<b>Materials physics:</b> NCrystal for temperature-dependent scattering in aluminium and beryllium, and for Bragg diffraction in graphite, with a separate crystal orientation calculated for each analyser.',
        '<b>Computing scale:</b> 200 million source neutrons on a 40-core dual-processor Intel Xeon system, from a particle file of about 400 MB.',
        '<b>Background analysis:</b> a peak and background fit of the detector signal, with bootstrap uncertainty estimates, for an aluminium sample. Background from upstream of the sample is not included.',
        '<b>Design insight:</b> a component-by-component removal study identified the dominant contributions to the background, and therefore where further optimisation should focus.'] },
      { title: 'Deep-learning deconvolution of neutron scattering spectra', text: 'A super-resolution U-Net in PyTorch that deconvolves the instrument resolution from simulated S(q,ω) maps, as a fast alternative to computing the resolution function point by point with Monte Carlo simulations.', list: [
        'Built a dataset of 12,496 matched low- and high-resolution maps from McStas simulations and an analytical phonon model, split 70/15/15 into training, validation and test sets.',
        'Designed a super-resolution U-Net that reconstructs 400 × 400 maps from 100 × 100 inputs, conditioned on six physical parameters (reciprocal-space position, lattice constants and band gap).',
        'Developed two versions with different training objectives: one recovers the shape and position of the dispersion, the other is designed to retain intensity variations from the low-resolution data.',
        'Added physics-based loss terms that enforce consistency between the reconstructions and the low-resolution data.',
        'Tested both versions on virtual experiments with an MnF₂ single crystal in the FANTASTIC digital twin, obtaining sharper reconstructions than the broadened input.',
        'In example test cuts at fixed energy, the shape-recovery model reproduced the true peak positions and removed most of the instrument broadening.'] },
    ] },
  { when: 'Dec 2026', title: 'McStas Tutor, SFN to ESS School on Time-of-Flight Spectroscopy', org: 'Société Française de la Neutronique (SFN)', place: 'Institut Laue-Langevin (ILL), Grenoble, France',
    short: 'I gave a 3-hour tutorial on Monte Carlo ray-tracing simulation with McStas, at a school on time-of-flight spectroscopy at spallation sources.',
    more: [{ text: '3 hours of tutoring. The school ran from 7 to 10 December 2026 and prepared users particularly for the European Spallation Source (ESS). McStas is Monte Carlo neutron ray-tracing software.', list: [
      'Prepared the teaching material, presented and demonstrated the software, and guided hands-on exercises.',
      'Covered the simulation of neutron guides and choppers, building up to a complete indirect-geometry time-of-flight spectrometer.',
      'Taught Python-based simulation and data analysis with McStasScript.',
      'Taught a mixed audience of Master’s and PhD students, postdocs, researchers, engineers and instrument staff.'] }] },
  { when: 'Jul 2025', title: 'Experimental Examination Marker, International Physics Olympiad (IPhO 2025)', org: 'Société Française de Physique (SFP), Experimental Examination Marking Team', place: 'Paris, France',
    short: 'I marked the experimental examination at the 55th International Physics Olympiad.',
    more: [{ text: '18 to 24 July 2025. Full-time, paid volunteering.', list: [
      'Evaluated and graded experimental papers, reviewing calculations, graphs and experimental results.',
      'Ensured accurate, fair and consistent grading by following standardised assessment criteria.'] }] },
  { when: 'Apr – Sep 2024', title: 'Scientific Software Development Intern', org: 'Commissariat à l’énergie atomique et aux énergies alternatives (CEA), Laboratory for Transport and Shielding (LTSD), SERMA', place: 'Gif-sur-Yvette (Saclay), France',
    short: 'I implemented automatic differentiation in the TRIPOLI-5 Monte Carlo particle transport code, to compute the temperature derivatives of Doppler-broadened neutron cross sections.',
    links: [['Project: TRIPOLI-5', '/projects/tripoli-5/'], ['Report', D + '25287971'], ['Code', 'https://github.com/kkaryos/automatic-differentiation-benchmarks']],
    more: [{ text: '2 April to 30 September 2024. Full-time, paid internship. Supervisors: Alexis Jinaphanh and Davide Mancusi. These derivatives are relevant to the Doppler reactivity coefficient.', list: [
      '<b>Key result:</b> integrated the selected library, Autodiff C++, into TRIPOLI-5, where it needed less computation time than finite differences in the cases tested.',
      'Used C++, CMake, Python and numerical computing libraries to integrate new functionality, resolve compatibility issues and improve calculation efficiency.',
      'Extended the SIGMA1 Doppler-broadening algorithm in the C++ backend with automatic differentiation, to compute the derivative of the cross section with respect to temperature.',
      'Extended the Python API with pybind11 bindings for C++ functions and data structures.',
      'Evaluated Autodiff C++, XAD, PyTorch Autograd and Clad, comparing numerical accuracy, execution time and memory consumption.',
      'Tested performance with predefined benchmark cases and GPerfTools to identify computational bottlenecks.',
      'Processed nuclear data libraries with energy-dependent cross-section tables of hundreds of thousands of data points.',
      'Visualised results, prepared performance comparisons and documented the methodology and implementation.'] }] },
  { when: 'Feb – Jul 2023', title: 'Undergraduate Research Student, Neutron Detection and Data Analysis', org: 'Aristotle University of Thessaloniki, School of Physics', place: 'Thessaloniki, Greece', logo: 'auth',
    short: 'Bachelor’s thesis project on neutron detection and spectroscopy with a nitrogen-filled spherical proportional counter, 1.3 m in diameter.',
    links: [['Project: neutron detector', '/projects/neutron-detector/'], ['University repository record', 'https://ikee.lib.auth.gr/record/349572/?ln=el']],
    more: [{ text: '15 February to 25 July 2023. Part-time (75%), unpaid. Supervisor: Prof. Ilias Savvidis. Thesis: “Spectroscopy and Detection of Atmospheric and Nuclear Reactor Neutrons Using a Spherical Proportional Counter”.', list: [
      'Analysed data from three detector runs using americium-241 alpha and americium–beryllium neutron sources, with two sensor designs and gas pressures of 500 mbar and 1 bar.',
      'Calibrated the detector’s energy scale by fitting Gaussian peaks in Origin to two known energies: 5.5 MeV alpha particles and the 625.87 keV thermal-neutron peak.',
      'Discriminated between thermal and fast neutrons by pulse amplitude and rise time, and extracted fast-neutron energy spectra from both neutron runs.',
      '<b>Result:</b> showed that the detector can operate as a neutron spectrometer as well as a counter. The run with a multi-ball (ACHINOS) sensor and double the gas pressure recorded more fast neutrons.',
      'Reviewed gas-filled detectors, neutron sources, neutron spectroscopy and background radiation, and documented the work in a 90-page thesis (English edition).'] }] },
  { when: 'Jun – Sep 2021', title: 'Physics and Mathematics Tutor', org: 'Self-employed (private tutoring)', place: 'Famagusta, Cyprus', short: 'I tutored high school students in Physics and Mathematics.',
    more: [{ text: '15 June to 30 September 2021. Part-time (50%), paid.', list: ['Taught and explained scientific concepts and mathematical methods.', 'Helped students solve problems and improve their analytical skills.'] }] },
  { when: 'Jul 2018 – Sep 2019', title: 'Military Service in Telecommunications (compulsory)', org: 'Cyprus National Guard, Telecommunications / Signals Corps', place: 'Liopetri, Famagusta District, Cyprus', short: 'I handled IT support, network administration, office operations and military telecommunications.',
    more: [{ text: '6 July 2018 to 6 September 2019. Full-time, paid.', list: [
      'Provided technical support for office computers and communication equipment.',
      'Assisted in configuring, maintaining and troubleshooting the unit’s local area network (LAN) and other infrastructure, including email, DNS servers and network-attached storage (NAS).',
      'Operated military radio systems to ensure reliable information exchange between units.',
      'Maintained radio and telephone communication infrastructure.',
      'Followed procedures for information handling and confidentiality.',
      'Processed documents, kept records and handled phone and email enquiries.'] }] },
];

export const education: Entry[] = [
  { when: 'Oct 2024 – Oct 2027 (expected)', title: 'PhD (in progress), Neutron Instrumentation and Computational Physics', org: 'Université Paris-Saclay, research at CEA, Laboratoire Léon Brillouin', place: 'Gif-sur-Yvette, France',
    short: 'Research on the design, simulation and optimisation of the FANTASTIC neutron spectrometer.', links: [['Project: FANTASTIC', '/projects/fantastic/']],
    more: [{ text: 'Supervisors: Xavier Fabrèges and Victor Balédent. The work is described in detail under <a class="link" href="#work">Work experience</a>.' }] },
  { when: 'Sep 2023 – Aug 2024', title: 'Master’s Degree in Nuclear Energy, Nuclear Reactor Physics and Engineering', org: 'Institut Polytechnique de Paris (with INSTN)', place: 'Gif-sur-Yvette, France', logo: 'ipp',
    short: 'One-year programme in nuclear engineering, with a strong focus on reactor physics and numerical simulation.',
    more: [{ text: '1 September 2023 to 30 August 2024. EQF level 7, 60 ECTS. The programme covered the theoretical and practical aspects of nuclear engineering.', list: [
      '<b>Nuclear and reactor physics:</b> nuclear reactions, neutron interactions, reactor operation and fuel behaviour.',
      '<b>Neutronics:</b> neutron transport, diffusion, criticality and flux calculations.',
      '<b>Numerical methods and scientific computing:</b> mathematical models, nuclear simulation codes and comparison of calculations.',
      '<b>Thermal-hydraulics and multiphysics:</b> heat transfer, fluid mechanics and their interaction with neutronics.',
      '<b>Uncertainty analysis:</b> evaluating uncertainties and their effects on simulation results.',
      '<b>Materials and safety:</b> reactor materials under irradiation, radiation protection, criticality safety and reactor safety principles.'] }] },
  { when: 'Sep 2019 – Jul 2023', title: 'Bachelor’s Degree in Physics (Ptychio Physikis)', org: 'Aristotle University of Thessaloniki', place: 'Thessaloniki, Greece', logo: 'auth',
    short: 'Four-year degree in theoretical, experimental and computational physics.',
    more: [{ text: '29 September 2019 to 25 July 2023. EQF level 6, 240 ECTS. The focus was on nuclear physics and its applications.', list: [
      '<b>Mathematics:</b> statistics, calculus, linear algebra, differential equations and numerical methods.',
      '<b>Data analysis and visualisation:</b> processing, interpreting and plotting scientific and experimental data.',
      '<b>Data quality:</b> evaluating measurement accuracy, statistical uncertainties and experimental errors.',
      '<b>Programming and computing:</b> Python, C, Fortran, MATLAB and Wolfram Mathematica.',
      '<b>Experimental physics:</b> laboratory measurements, scientific instruments and experimental procedures.',
      '<b>Research and documentation:</b> literature reviews, scientific reports and presentation of results.'] }] },
  { when: 'Sep 2015 – Jun 2018', title: 'Upper Secondary School Certificate (Apolytirion Lykeiou)', org: 'Lyceum of Kokkinochoria “Foti Pitta”', place: 'Frenaros, Famagusta, Cyprus',
    short: 'Three years focused on Information Technology, Mathematics, Physics and Chemistry.',
    more: [{ text: '1 September 2015 to 25 June 2018. EQF level 4. Developed analytical thinking, problem-solving, programming and computer skills.' }] },
];

export const volunteering: Entry[] = [
  { when: '', title: 'Peer Reviewer, ICANS Conference', org: 'European Spallation Source ERIC (ESS)', short: 'I reviewed one paper for the ICANS (International Collaboration on Advanced Neutron Sources) conference.' },
  { when: 'Oct 2024 – Jun 2025', title: 'Residents’ Committee Member, Student Representative', org: 'Fondation Hellénique, Cité internationale universitaire de Paris', place: 'Paris, France', short: 'I represented residents and helped run the committee, including its treasury.',
    more: [{ text: '1 October 2024 to 30 June 2025. Part-time (20%), unpaid volunteering.', list: ['Communicated with the administration on residents’ behalf and helped organise social and cultural events.', 'Managed the committee’s treasury, including budgets, income, expenses and financial records.'] }] },
  { when: 'Feb – Jun 2021', title: 'Grading Assistant, General Physics III', org: 'Aristotle University of Thessaloniki', place: 'Thessaloniki, Greece', logo: 'auth', short: 'I evaluated and graded weekly problem sets for the undergraduate course General Physics III, from 10 February to June 2021.' },
];

export interface Row { when: string; title: string; note?: string; more?: string; links?: [string, string][] }
export const awards: { title: string; note?: string; rows: Row[] }[] = [
  { title: 'Scholarships', note: 'All awarded on academic merit, each covering the full duration of the degree.', rows: [
    { when: 'Oct 2024', title: 'IKYK PhD Scholarship', note: 'Cyprus State Scholarship Foundation (IKYK)' },
    { when: 'Sep 2023', title: 'France Excellence Scholarship (Master’s)', note: 'Campus France' },
    { when: 'Sep 2023', title: 'IKYK + Campus France Master’s Scholarship', note: 'Cyprus State Scholarship Foundation (IKYK) and Campus France' },
    { when: 'Sep 2019', title: 'IKYK Bachelor’s Scholarship', note: 'Cyprus State Scholarship Foundation (IKYK)' }] },
  { title: 'International competitions', rows: [
    { when: 'Jul 2019', title: 'Represented Cyprus at the International Chemistry Olympiad (IChO)', note: 'Paris, France' },
    { when: 'Jul 2018', title: 'Represented Cyprus at the International Physics Olympiad (IPhO)', note: 'Lisbon, Portugal' },
    { when: '2018', title: 'Represented Cyprus at the European Statistics Olympiad (ESO)' }] },
];
export const publications: Row[] = [
  { when: 'Dec 2026', title: 'FANTASTIC, an indirect-geometry TOF spectrometer designed for the ICONE neutron source', note: 'K. Karyos, F. Ott and X. Fabrèges. Submitted to <em>Review of Scientific Instruments</em>. Available as a preprint.', links: [['arXiv:2612.13302', paper]] },
  { when: 'Dec 2026', title: 'Testing the computation of the Doppler Effect on Cross Sections using an Automatic Differentiation Method', note: 'Master’s internship report, published on Zenodo.', links: [['Zenodo record 25287971', D + '25287971']] },
  { when: '2023', title: 'Spectroscopy and Detection of Atmospheric and Nuclear Reactor Neutrons Using a Spherical Proportional Counter', note: 'Bachelor’s thesis, Aristotle University of Thessaloniki. The Greek original is the authoritative version. The English edition (December 2026) is an AI-assisted translation.', links: [['University repository record', 'https://ikee.lib.auth.gr/record/349572/?ln=el'], ['Zenodo record 25073197', D + '25073197']] },
];
export const conferences: Row[] = [
  { when: 'Dec 2026', title: 'WINS/QENS conference', note: 'Abstract on FANTASTIC submitted' },
  { when: 'Oct 2026', title: 'Journées de la Neutronique (JDN 2026)', note: 'Oral presentation' },
  { when: 'Apr 2026', title: 'ICANS XXV, International Collaboration on Advanced Neutron Sources', note: 'Oral presentation' },
  { when: 'Mar 2026', title: 'HIRES 2026, Synergies in High Resolution Spectroscopy', note: 'Poster' },
  { when: 'Nov 2025', title: 'Neutron Sources and Neutron Instrumentation: A Complex Ecosystem (MLZ / LLB 2025)', note: 'Garching, Germany. Presentation' },
  { when: 'Jul 2025', title: 'International Conference on Neutron Scattering (ICNS 2025)', note: 'Poster, and presentation: “Advanced computer simulations methods for neutron scattering instruments”' },
  { when: 'Jun 2025', title: 'Journées de la Neutronique (JDN 2025)', note: 'Poster' },
  { when: 'Apr 2025', title: 'ELENA CANS instrumentation workshop', note: 'Presentation' },
];
export const training: { title: string; rows: Row[] }[] = [
  { title: 'Neutron scattering and nuclear physics', rows: [
    { when: 'Jun 2026', title: 'Advanced School “Inelastic Neutron Scattering” (SISN TNT)', note: 'Società Italiana di Scienze Neutroniche (SISN)' },
    { when: 'Sep 2025', title: '27th Laboratory Course in Neutron Scattering', note: 'Forschungszentrum Jülich' },
    { when: 'Nov 2024', title: 'OpenMC', note: 'OECD Nuclear Energy Agency (NEA), Boulogne-Billancourt, France. 12 to 15 November 2024, 4 days. Training in the OpenMC Monte Carlo particle transport code.', more: 'Credential ID: 124577125', links: [['OpenMC certificate', 'https://www.credential.net/32a2a065-8b44-4014-9b3e-7910ce397ed9']] },
    { when: 'Jul 2022', title: 'Culham Plasma Physics Summer School', note: 'UK Atomic Energy Authority (UKAEA), Oxford, UK. 18 to 29 July 2022' }] },
  { title: 'Programming, machine learning and AI', rows: [
    { when: 'Nov 2024', title: 'Python', note: 'SCAI, Sorbonne Cluster for Artificial Intelligence, Paris, France. 1 to 10 November 2024, 7 days.', more: 'Credential ID: 8293688522KK' },
    { when: 'Aug 2024', title: 'Generative AI (Verified Certificate)', note: 'edX.', more: 'Credential ID: e5ac58a9069447229c94e1d512493866', links: [['Generative AI certificate', 'https://courses.edx.org/certificates/e5ac58a9069447229c94e1d512493866']] },
    { when: 'May 2020', title: 'Introduction to Programming Using Python', note: 'Aristotle University of Thessaloniki' },
    { when: '', title: 'Machine Learning 1: Introduction <span lang="fr">(Apprentissage machine 1 : introduction)</span>', note: 'SCAI, Sorbonne Cluster for Artificial Intelligence.', more: 'Credential ID: 7419225997KK' }] },
  { title: 'English and IT certificates', rows: [
    { when: 'Dec 2022', title: 'IELTS Academic', note: 'British Council' },
    { when: '', title: 'IGCSE English as a Second Language', note: 'Cambridge International Education. Grade A' },
    { when: '', title: 'IGCSE Information and Communication Technology', note: 'Cambridge International Education. Grade A*' },
    { when: '', title: 'ECDL Core (all modules)', note: 'ICDL Certification' }] },
];
export const skills: [string, string][] = [
  ['Programming', 'Python, C++, C, pybind11, CMake'],
  ['Scientific Python', 'NumPy, SciPy, Pandas, Matplotlib, Scipp, Jupyter'],
  ['Machine learning', 'PyTorch, U-Net'],
  ['Simulation', 'McStas, OpenMC, NCrystal, MCPL, GEOUNED (CAD to Monte Carlo geometry), TRIPOLI-5, Monte Carlo methods, neutron ray tracing, particle transport, digital twins'],
  ['Optimisation and statistics', 'Optuna, constrained multivariable optimisation, uncertainty quantification, inverse problems'],
  ['High-performance computing', 'Linux clusters, MPI, Slurm, GPUs'],
  ['Software and data tools', 'Git, GitHub, GitLab, Docker, HDF5, automated and reproducible workflows'],
  ['Other scientific tools', 'MATLAB, Wolfram Mathematica, OriginLab, LaTeX, Fortran'],
  ['IT and systems', 'Windows, macOS, Linux, networking, Raspberry Pi projects, Microsoft Office'],
  ['Physics and engineering', 'Neutron optics, inelastic neutron scattering, time-of-flight and triple-axis spectroscopy, crystal diffraction, detector systems, radiation transport, reactor physics'],
];
export const languages = [
  ['Greek', 'Native', 'C2', 'C2', 'C2', 'C2', 'C2'],
  ['English', 'C1', 'C2', 'C1', 'C1', 'C1', 'C1'],
  ['French', 'B1', 'B2', 'B2', 'A2', 'A2', 'B1'],
];
