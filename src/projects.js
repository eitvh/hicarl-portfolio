export const projects = {
  search: {
    title: 'AI Topic Search', date: 'Sep 2025 – Present', category: 'industry',
    summary: 'Search Instagram and YouTube posts by meaning, even without an exact keyword match.',
    description: 'I built Cloudbreakr’s search pipeline from data extraction to retrieval. It turns captions and transcripts into topic tags, groups related themes and summarises what each creator talks about.',
    engineering: 'I cleaned MySQL records and removed duplicate posts before sending batches to OpenAI. Checkpoints let interrupted jobs resume without repeating writes. I tracked cost and processing time across millions of rows. MongoDB Atlas runs vector search, with a Python cosine similarity fallback for self-hosted databases.',
    tags: ['Python','OpenAI','MongoDB','MySQL','Vector Search']
  },
  subtitles: {
    title: 'CantoSubAI', date: 'May – Aug 2025', category: 'industry',
    summary: 'Automatic subtitles for Cantonese audio and video, with English language support.',
    description: 'CantoSubAI generates subtitles for Cantonese recordings. Creators can manage subtitling projects and generate creative ideas and images in the same workspace.',
    engineering: 'I checked the AI-generated subtitles for accuracy, timing and consistent language. I also implemented internationalization features, including support for English subtitles.',
    tags: ['AI subtitles','Internationalization'], url: 'https://cantosubai.com/en', screenshot: '/cantosubai.jpg'
  },
  sales: {
    title: 'Sales Management System (BETA)', date: 'Mar 2024 – Mar 2025', category: 'industry',
    summary: 'Live campaign metrics and automated reporting for Cloudbreakr’s sales team.',
    description: 'I developed and launched Cloudbreakr’s internal sales and campaign management beta. It collects real-time metrics from Instagram, YouTube and Facebook so teams can track campaigns without compiling reports by hand.',
    engineering: 'I designed the database, user journeys and access controls. I built the interface in React, used Redux Toolkit to manage state and connected it to Node.js through REST APIs. I packaged the application with Docker for consistent deployments.',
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
    title: 'ePEDdiatrics', date: 'Oct 2022 – Jul 2023', category: 'academic',
    summary: 'An Android guide to childhood diseases, nearby clinics and hospitals.',
    description: 'For my final year project at UKM, I built an Android app to help parents learn about childhood diseases, find nearby paediatric care and test their knowledge with short quizzes.',
    engineering: 'I used Java and Android Studio to build a simple interface with three main tasks. Parents can browse disease information, look up clinics and hospitals, or take a quiz.',
    tags: ['Java','Android Studio','Health education']
  },
  care: {
    title: 'UKMCare', date: 'Oct 2021 – Jan 2023', category: 'academic',
    summary: 'Student financial aid and event crowdfunding at UKM.',
    description: 'My team built UKMCare for Universiti Kebangsaan Malaysia (UKM). Students can request financial aid or raise funds for events, and donors can contribute directly to the campaigns they choose.',
    engineering: 'We used JavaScript and Python to bring student aid applications, campaign listings and donations together on one website.',
    tags: ['JavaScript','Python','Crowdfunding']
  }
};

export function renderProjects() {
  const grid = document.querySelector('.projects');
  const labels = {industry:'Cloudbreakr',personal:'Personal',academic:'UKM'};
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
