"""Run after generating static pages. Needs lxml. Keep the bespoke Kuara gallery."""
import json
import re
from html import escape as esc
from pathlib import Path
from lxml import html

root = Path(__file__).resolve().parents[1]
highlights = json.loads((root/'data/facilitator-highlights.json').read_text())
people = {root/f['url'][1:]/'index.html':f for f in json.loads((root/'data/facilitators.json').read_text())
          if f.get('publicationStatus') == 'published'}
channel = 'https://whatsapp.com/channel/0029Vb9Y7Dq002T3QojQ1V2F'
wa = f'href="{channel}" target="_blank" rel="noopener"'
wa_icon = '''<svg class="channel-icon" aria-hidden="true" viewBox="0 0 32 32" width="32" height="32" fill="none">
<path stroke="currentColor" stroke-width="2" d="M5 22.7A13 13 0 1 1 10 27.5L3 29.4Z"/>
<path fill="currentColor" d="M10.8 9c-1.6.1-2.8 2.4-2.4 4.4.6 3.6 6 9.4 11.1 10 2.2.2 4.1-1.6 4.1-3.4 0-.6-.6-.8-1-1l-3.2-1.5c-.6-.3-1.1.3-1.9 1.4-.3.4-.7.4-1.2.1a12 12 0 0 1-3.8-3.7c-.2-.3-.3-.6.1-1l1-1.4c.3-.5-.8-2.6-1.3-3.6-.3-.5-.9-.4-1.5-.3Z"/></svg>'''
style = '<link rel="stylesheet" href="/assets/css/facilitators.css?v=20261217-facilitators">'
def replace_copy(s):
    return re.sub(r'(?<![\w/#-])[Pp]roviders?\b(?![-/])',
                  lambda m: m[0].replace('provider','facilitator').replace('Provider','Facilitator'),s)

def terminology(source):
    def edit(m):
        part=m[0]
        if part.startswith('<script') and 'application/ld+json' in part:
            return re.sub(r'"(?:[^"\\]|\\.)*"',lambda v:v[0] if part[v.end():].lstrip().startswith(':') else replace_copy(v[0]),part)
        if part.startswith(('<style','<script','<!--')):return part
        if part.startswith('<'):
            return re.sub(r' (?:aria-label|title|placeholder|content|alt)="[^"]*"',lambda v:replace_copy(v[0]),part)
        return replace_copy(part).replace("provider-managed","facilitator-managed")
    return re.sub(r'<!--.*?-->|<script\b.*?</script>|<style\b.*?</style>|<[^>]+>|[^<]+',edit,source,flags=re.S).replace('%20provider','%20facilitator')

def link(label,url,cls):
    attrs = ' target="_blank" rel="noopener"' if url.startswith('http') else ''
    return f'<a class="{cls}" href="{esc(url)}"{attrs}>{esc(label)}</a>'

def profile(s,f):
    if f['id']==6:
        return s.replace('<main class="container">','<main id="main-content" class="container">').replace(
            '<div class="topbar">','<a class="skip-main" href="#main-content">Skip to content</a><div class="topbar">',1) if 'id="main-content"' not in s else s
    doc=html.fromstring(s)
    name=esc(f['name'])
    idx=f['id']
    lead, *facts, tip = highlights.get(str(idx),[f['profileLead'],f['overview']])
    original=doc.xpath('//div[@class="island-profile-title"]/a|//a[@data-main-action]')[0]
    primary=original.get('href')
    action=link(original.text_content().strip(),primary,'primary-btn').replace('<a ','<a data-main-action="" ',1)
    contact=doc.xpath('//aside[@id="contact"]//a')
    pills=[]
    seen={primary}
    for a in contact:
        url=a.get('href')
        if url in seen or not url.startswith(('https://','mailto:')):continue
        if url.startswith('mailto:'): label='Email'
        elif 'wa.me/' in url or 'whatsapp.com' in url:label='WhatsApp'
        elif 'instagram.com' in url:label='Instagram'
        elif 'Google Maps' in a.text_content():
            label=a.text_content().split(' · ')[0]+' map' if idx==8 else 'Map'
        elif url==f.get('website') or 'Website' in a.text_content():label='Website'
        else:continue
        pills.append(link(label,url,'pill-link'))
        seen.add(url)
    pills.append(link('Visit details','#contact','pill-link'))
    tags=doc.xpath('//*[@class="profile-practice-tags"]/span/text()') or f['categories']
    chips=''.join(f'<span class="chip">{esc(t)}</span>'for t in tags[:4])
    stats=''.join(f'<div class="stat"><strong>{esc(a)}</strong><span>{esc(b)}</span></div>'
                  for a,b in (pair.split('|') for pair in facts))
    photos=doc.xpath('//*[@data-photo]')
    pic=f.get('image','')
    board=''
    graphic=(not pic or idx in (9,24))
    bg='' if graphic else f'<img class="fac-cover" src="{esc(pic)}" alt="" fetchpriority="high">'
    mark=(f'<img class="fac-logo" src="{esc(pic)}" alt="">' if idx==9 else '<span class="fac-mark" aria-hidden="true"></span>')
    if len(photos)>1:
        boardnode=doc.xpath('//main/section[contains(@class,"photo-board")]')[0]
        boardnode.set('id','gallery')
        for img in boardnode.xpath('.//img'):
            img.set('loading','lazy')
            img.attrib.pop('fetchpriority',None)
        board=html.tostring(boardnode,encoding='unicode',with_tail=False)
        action+=link('View gallery','#gallery','secondary-btn')
    elif photos:
        label={9:'View logo',24:'View poster'}.get(idx,'View photo')
        action+=f'<button type="button" class="secondary-btn" data-photo="{esc(photos[0].get("data-photo"))}" data-caption="{name}">{label}</button>'
    if not any(a.get('href')=='#about' for a in contact):
        action+=link('About','#about','secondary-btn')
    visit=doc.xpath('//*[@class="visit-fact"]')
    note=html.tostring(visit[0],encoding='unicode',with_tail=False) if visit else ''
    crumb=doc.xpath('//nav[@class="profile-breadcrumbs"]')[0]
    breadcrumb=html.tostring(crumb,encoding='unicode',with_tail=False)
    variant=' fac-art tone-'+str(idx%4) if graphic else ''
    hero=f'''<section class="profile-hero fac-hero{variant}" aria-labelledby="fac-title">
{bg}<div class="profile-hero-grid">
<div class="fac-intro"><span class="eyebrow light">{esc(f['region'].replace(', ',' · '))}</span>
<h1 id="fac-title">{name}</h1><p class="lead light-lead">{esc(lead)}</p>
<div class="stat-row">{stats}</div><div class="hero-actions">{action}</div></div>
<aside class="hero-card fac-card" aria-label="Plan your visit">{mark}
<h2>{name}</h2><p>{esc(tip)}</p>
<div class="chip-row">{chips}</div><div class="pill-row">{''.join(pills)}</div></aside>
</div></section>
{breadcrumb}{note}{board}
'''
    start=s.index('>',s.index('<main '))+1
    end=s.index('<div class="island-profile-layout">',start)
    return s[:start]+hero+s[end:]

def finish(p,s):
    if p in people:s=profile(s,people[p])
    s=terminology(s).replace('href="/facilitators/">Explore</a>','href="/facilitators/">Facilitators</a>')
    s=re.sub(r'<span class="experience-no">\d+</span>','',s)
    if 'facilitators.css?' not in s:s=s.replace('</head>',style+'</head>')
    s=re.sub(r'(/(?:assets/js/(?:main|agenda|guides|island)|data/site-data)\.js)(?:\?v=[^"]*)?"',r'\1?v=20261217-facilitators"',s)
    if 'class="channel-footer"' not in s:
        s=s.replace('<div class="footer-socials">',f'<div class="footer-socials"><a class="channel-footer" {wa}>WhatsApp channel ↗</a>')
    if p==root/'index.html' and 'class="daily-channel"' not in s:
        s=s.replace('Help me choose ↗</a>',f'Help me choose ↗</a><a class="channel-shortcut" {wa}>{wa_icon}Daily WhatsApp updates ↗</a>')
        s=s.replace('<section class="container island-week">',f'''<section class="container island-week">
<div class="daily-channel">{wa_icon}<div><h2>Today on the island, on WhatsApp</h2>
<p>Every morning at 06:00 Lombok time, get the day’s classes, workshops and retreats across Lombok and the Gili Islands.</p></div>
<a class="island-button light" {wa}>Follow the channel ↗</a></div>''')
    if p==root/'agenda/index.html' and 'class="channel-agenda"' not in s:
        s=s.replace('<div class="daily-tools"><a href="https://whatsapp.com/channel/', '''<div class="channel-agenda"><p>Follow our WhatsApp channel for today’s activities across Lombok and the Gilis, every morning at 06:00 local time.</p><div class="daily-tools"><a href="https://whatsapp.com/channel/''',1)
        s=s.replace('Follow on WhatsApp ↗',wa_icon+'Follow on WhatsApp ↗').replace('Share a day</button></div></section>','Share a day</button></div></div></section>')
    if p==root/'facilitators/index.html' and 'class="fac-filters"' not in s:
        s=s.replace('<div class="directory-location-row">','<div class="fac-filters"><div class="directory-location-row">').replace('<span data-map-note></span></div>','</div></div>').replace('Use the map for orientation.','<span data-map-note></span>')
        s=s.replace('Where would you like to explore?', 'Area').replace('Find a local facilitator.','Find a local facilitator')
    return s

if __name__=='__main__':
    for p in [*root.rglob('index.html'),root/'404.html']:
        s=p.read_text()
        if 'footer-socials' in s:
            new=finish(p,s)
            if new!=s:p.write_text(new)
