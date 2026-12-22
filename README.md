<p align="center">
  <img src="assets/shared/profile.jpg" width="110" alt="Manuel Bezerra-Brandao">
</p>

# Manuel Bezerra-Brandao · Personal homepage

A multilingual academic and professional portfolio for my work in computer science, research, and higher education.

**Languages:** [English](index.html) · [Español](es/index.html) · [Português](pt/index.html)

## Motivation

I built this homepage to bring together my research, professional experience, academic activities, and projects in a space that I can organize and update in my own way.

A personal website offers the flexibility to present the details of a multidisciplinary career, connect publications with projects and supporting documents, and let visitors explore what interests them most. It also gives me a place to share reflections and technical notes as my research evolves.

This project was inspired by my colleague and friend [Mariela Nina](https://marielanina.vercel.app/), whose homepage encouraged me to create my own. I share more about that motivation in [my first blog post](blog-why-a-homepage.html).

## Explore the website

| Section | Content |
| --- | --- |
| [Home](index.html) | About me, research interests, and scientific illustrations of time-series analysis, domain adaptation, and remaining useful life. |
| [CV](cv.html) | Education, professional experience, academic service, honors, volunteering, and peer review. |
| [Research](research.html) | Conference papers, journal articles, theses, abstracts, figures, and links to publications and code. |
| [Groups & Projects](projects.html) | Research groups, software and research projects, funding information, and professional memberships. |
| [Certificates](certificates.html) | On-site and online training, with credential details and supporting certificates. |
| [Blog](blog.html) | Research notes, technical writing, and personal reflections. |
| [Contact](contact.html) | Email addresses, academic profiles, and opportunities to connect and collaborate. |

## Implementation

The website is a responsive static site built with HTML, CSS, and vanilla JavaScript. It includes three language versions, navigable publication figures and documents, interactive photo carousels, expandable details, and scientific diagrams in the homepage slideshow.

The research illustrations are synthetic and conceptual. They explain the methods and ideas that motivate my research.

The repository contains the public website and its referenced assets. Original working materials and private documents are stored separately in the local authoring project.

### Repository structure

```text
assets/
├── home/          Homepage photos and video
├── cv/            Education, experience, honors, and academic service
├── research/      Publication figures and presentation certificates
├── projects/      Research groups, projects, and memberships
├── certificates/  Training credentials and previews
└── shared/        Institutional logos, icons, flags, and profile photo
es/                Spanish HTML pages
pt/                Portuguese HTML pages
*.html             English HTML pages
style.css          Shared styles
home.js            Homepage graphics and slideshow
site.js            Publication, document, and photo interactions
portrait.js        Profile photo interaction
```

The site can be previewed locally by opening `index.html` in a browser, and can be hosted on a static hosting service such as Vercel or GitHub Pages.

## Logo credits and acknowledgments

Institutional and organization logos identify the universities, research groups, projects, funding agencies, and professional societies associated with the activities documented here. The respective organizations retain their trademark rights.

- **UNIFESP** — [UNIFESP logo](https://commons.wikimedia.org/wiki/File:Logo_Unifesp_quadrado.png), attributed to UNIFESP and published by SSoster (WMB) under [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). The supplied graphic is included as published.
- **PUCP and AAII** — logos from their [institutional university website](https://www.pucp.edu.pe/) and [student association page](https://facultad-ciencias-ingenieria.pucp.edu.pe/agrup_estudiantil/asociacion-de-alumnos-de-ingenieria-informatica/).
- **EMBL-EBI** — logo from the [institute's website](https://www.ebi.ac.uk/).
- **AWS and IEEE** — [AWS logo](https://commons.wikimedia.org/wiki/File:Amazon_Web_Services_Logo.svg) and [IEEE logo](https://commons.wikimedia.org/wiki/File:IEEE_logo.svg), sourced through Wikimedia Commons.
- **Google Scholar** — icon from [Simple Icons](https://simpleicons.org/).

The other marks and logos are included for their respective institutional and professional contexts.
