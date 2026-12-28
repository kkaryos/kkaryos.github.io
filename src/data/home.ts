// Text. No result numbers and no unpublished figures.
export const links = {
  demo: 'https://fantastic.karyos.eu/',
  linkedin: 'https://www.linkedin.com/in/kyriakos-karyos-55b223287/',
  github: 'https://github.com/kkaryos',
  orcid: 'https://orcid.org/0009-0002-6435-9154',
};

export const emails = ['kyriakos@karyos.eu', 'kyriakos.karyos@cea.fr'];

export const sentence =
  'I develop Monte Carlo simulations and digital twins of neutron instruments, to predict and optimise their performance before construction.';

export const intro =
  'I am a PhD researcher at CEA, the French Alternative Energies and Atomic Energy Commission, and Université Paris-Saclay. I develop software for Monte Carlo simulation, design optimisation and data analysis in Python and C++, and run it on high-performance computing clusters. My main project is FANTASTIC, an indirect-geometry time-of-flight neutron spectrometer at the design stage, which I study with a digital twin.';

import type { Name } from '../components/Logo.astro';
export type Art = 'fan' | 'noise' | 'sharpen' | 'derivative' | 'sphere';
export interface Project {
  at: Name[]; tool?: Name; verb?: string;
  art: Art; short: string; title: string; text: string; tags: string[]; href: string; demo?: string;
}

export const projects: Project[] = [
  { at: ['cea', 'ups'], tool: 'mcstas', art: 'fan', short: 'FANTASTIC', title: 'FANTASTIC: a virtual neutron instrument',
    text: 'Design and digital twin of an indirect-geometry time-of-flight neutron spectrometer, from the moderator to the detectors. The interactive 3D model shows the geometry and representative neutron trajectories.',
    tags: ['Python', 'McStas', 'Scipp', 'Optuna', 'Bash', 'C'], href: '/projects/fantastic/', demo: links.demo },
  { at: ['cea', 'ups'], tool: 'openmc', art: 'noise', short: 'Background model', title: 'Estimating the signal-to-background ratio',
    text: 'Coupled McStas and OpenMC Monte Carlo simulations that predict the detector background and identify the components that cause it.',
    tags: ['OpenMC', 'McStas', 'Python'], href: '/projects/background-model/' },
  { at: ['cea', 'ups'], tool: 'pytorch', art: 'sharpen', short: 'Higher resolution with a neural network', title: 'Improving the resolution of neutron data with a neural network',
    text: 'A neural network trained on simulated pairs of low- and high-resolution S(q,ħω) maps, to predict the sharper map from an instrument’s measurement.',
    tags: ['Python', 'PyTorch'], href: '/projects/neural-network/' },
  { at: ['cea', 'ipp'], tool: 'tripoli', verb: 'Worked on', art: 'derivative', short: 'TRIPOLI-5', title: 'On-the-fly Doppler broadening and temperature derivatives in TRIPOLI-5',
    text: 'Automatic differentiation of the SIGMA1 algorithm, to compute the temperature derivatives of neutron cross sections during the Monte Carlo simulation.',
    tags: ['C++', 'CMake', 'pybind11'], href: '/projects/tripoli-5/' },
  { at: ['auth'], art: 'sphere', short: 'Neutron detector', title: 'Detecting neutrons with a spherical proportional counter',
    text: 'Energy calibration of a nitrogen-filled spherical proportional counter and discrimination between thermal and fast neutrons.',
    tags: ['Data analysis', 'Origin'], href: '/projects/neutron-detector/' },
];

export const skills: [string, string][] = [
  ['Programming', 'Python, C++, C, Bash, pybind11, CMake'],
  ['Simulation', 'Monte Carlo methods, McStas, OpenMC, TRIPOLI-5, digital twins'],
  ['Data and optimisation', 'NumPy, SciPy, Pandas, Matplotlib, Scipp, Optuna, uncertainty quantification'],
  ['Computing and tools', 'Linux clusters, MPI, Slurm, GPUs, Git, Docker, HDF5'],
  ['Machine learning', 'PyTorch, U-Net'],
  ['Languages', 'Greek (native), English (C1), French (B1)'],
];

export const path = [
  { place: 'Cyprus', when: 'until 2019', text: 'I grew up here and represented Cyprus at the International Physics Olympiad in 2018 and the International Chemistry Olympiad in 2019.' },
  { place: 'Thessaloniki', when: '2019–2023', text: 'Bachelor’s degree in Physics at Aristotle University of Thessaloniki. My thesis was on neutron detection and spectroscopy with a nitrogen-filled spherical proportional counter.' },
  { place: 'Paris area', when: 'since 2023', text: 'Master’s degree in Nuclear Energy at Institut Polytechnique de Paris (with INSTN), then an internship on the TRIPOLI-5 code at CEA. Since October 2024 I have worked on FANTASTIC at CEA’s Laboratoire Léon Brillouin. I expect to finish my PhD in October 2027.' },
];
