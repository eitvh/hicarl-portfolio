export const projects = {
  search: {
    title: 'AI Topic Search', date: 'Sep 2025 – Present', category: 'industry',
    summary: 'Find creators by what they talk about.',
    description: 'I built a search pipeline for Instagram and YouTube that turns captions and transcripts into topic tags and summaries for each creator.',
    engineering: 'I cleaned and deduplicated posts from MySQL, split OpenAI batch jobs into resumable chunks and stored embeddings in MongoDB. Search uses Atlas Vector Search, with a Python cosine similarity fallback for self-hosted databases.',
    tags: ['Python','OpenAI','MongoDB','MySQL']
  },
  subtitles: {
    title: 'CantoSubAI', date: 'May – Jul 2025', category: 'industry',
    summary: 'Cantonese audio and video, subtitled for a wider audience.',
    description: 'I worked on subtitle quality and language support for Cloudbreakr’s AI subtitling platform.',
    engineering: 'I monitored subtitle timing, accuracy and language consistency, and implemented internationalization features including English subtitle support.',
    tags: ['AI subtitles','Internationalization'], url: 'https://cantosubai.com/en', screenshot: '/cantosubai.jpg'
  },
  sales: {
    title: 'Sales Management System', date: 'Mar 2024 – Mar 2025', category: 'industry',
    summary: 'One workspace for sales and influencer campaigns.',
    description: 'I designed and launched the beta of an internal platform for managing sales, collecting campaign metrics and automating reports.',
    engineering: 'I designed workflows, access controls and the database. I connected a React and Redux Toolkit interface to Node.js REST APIs, integrated social engagement data and containerized the application with Docker.',
    tags: ['React','Redux Toolkit','Node.js','Docker'], url: 'https://campaigns.cloudbreakr.com/Login'
  },
  portfolio: {
    title: 'hicarl', date: '2026', category: 'personal',
    summary: 'The interactive portfolio you’re exploring.',
    description: 'I built this portfolio to bring my software engineering work and experiments with 3D graphics together.',
    engineering: 'Three.js renders the moon, a wave of particles and six interactive project scenes. I used the browser’s visibility APIs to limit rendering while scrolling and added controls for visitors who prefer less motion.',
    tags: ['Three.js','JavaScript','Vite']
  },
  pediatrics: {
    title: 'ePEDiatrics', date: 'Oct 2022 – Jul 2023', category: 'academic',
    summary: 'A mobile guide to children’s health for parents.',
    description: 'For my final year project I built an app that helps parents learn about childhood diseases and find nearby clinics and hospitals.',
    engineering: 'I organized disease information, clinic listings and short quizzes into a mobile interface that parents can navigate easily.',
    tags: ['Mobile development','Health education']
  },
  care: {
    title: 'UKMCare', date: 'Oct 2022 – Jan 2023', category: 'academic',
    summary: 'Financial aid and fundraising for UKM students.',
    description: 'I worked on a university website where students can request assistance and raise funds for events.',
    engineering: 'The site brings together financial aid requests, campaign discovery and direct donations to individual campaigns.',
    tags: ['Web development','Crowdfunding']
  }
};

export function renderProjects() {
  const grid = document.querySelector('.projects');
  const labels = {industry:'Industry',personal:'Personal',academic:'University'};
  for (const [key, project] of Object.entries(projects)) {
    const card = document.createElement('button');
    card.className = 'project reveal';
    card.dataset.project = key;
    card.dataset.category = project.category;
    card.setAttribute('aria-label', 'View ' + project.title);
    card.innerHTML = `
      <span class="cover ${key}">
        <span class="art-top mono">${labels[project.category]}<span>${project.date}</span></span>
        <svg viewBox="0 0 460 170" aria-hidden="true"></svg>
        <span class="project-open" aria-hidden="true"><i></i><i></i></span>
      </span>
      <span class="project-info"><strong>${project.title}</strong></span>
      <span class="summary">${project.summary}</span>
      <span class="skills">${project.tags.map(tag=>'<span>'+tag+'</span>').join('')}</span>`;
    const svg = card.querySelector('svg');
    const repeat = (n, draw) => Array.from({length:n}, (_,i)=>draw(i)).join('');
    switch (key) {
      case 'search':
        svg.innerHTML = repeat(36,i=>`<ellipse cx="230" cy="85" rx="144" ry="32" transform="rotate(${i*1.45-25} 230 85)"/>`);
        break;
      case 'subtitles':
        svg.innerHTML = repeat(74,i=>{const h=6+Math.abs(Math.sin(i*.19)*Math.cos(i*.73))*67;return `<path stroke-width="3" d="M${47+i*5} ${85-h}v${2*h}"/>`});
        break;
      case 'sales':
        svg.innerHTML = repeat(19,i=>`<rect x="${94+i*13}" y="${105-i*4}" width="40" height="${35+i*4}" rx="6"/>`);
        break;
      case 'pediatrics':
        svg.innerHTML = repeat(12,i=>`<path transform="translate(0 ${i*3})" d="M50 68H168L190 48L211 118L240 7L260 82L282 68H410"/>`);
        break;
      case 'portfolio':
        svg.innerHTML = repeat(20,i=>`<ellipse cx="230" cy="85" rx="${4+i*4}" ry="80"/>`);
        break;
      case 'care':
        svg.innerHTML = repeat(15,i=>`<path transform="translate(230 85) scale(${1-i*.055})" d="M0 75C-220 -30 -62 -115 0 -36C62 -115 220 -30 0 75Z"/>`);
    }
    grid.append(card);
  }
}
