/* Reference-led visual study. Content and media are taken from the existing site. */
(() => {
  if (document.documentElement.dataset.study !== 'reference') return;
  document.title = '熊飞 Whisper · 空间与影像';
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', '#08090e');
  const oldHero = document.querySelector('.identity-hero');
  const oldWork = document.getElementById('work');
  const architecture = oldHero.querySelector('.hero-image-link');
  const film = oldHero.querySelector('.scene-film-main');
  const filmName = oldHero.querySelector('[data-scene-stage]').dataset.filmTitle;
  const heroName = oldHero.querySelector('[data-scene-stage]').dataset.architectureTitle;
  const originalTitle = oldHero.querySelector('.identity-statement').textContent;
  const credentials = oldHero.querySelector('.identity-titles').cloneNode(true);
  const chapterPanels = [...oldWork.querySelectorAll('.chapter-panel')];
  const butterfly = document.querySelector('.image-selection a[href="projects/image-260429.html"]');
  const hero = document.createElement('section');
  hero.className = 'ref-hero';
  hero.setAttribute('aria-labelledby', 'hero-title');
  hero.innerHTML = `
    <canvas id="reference-particles" aria-hidden="true"></canvas>
    <div class="ref-glow ref-glow-violet" aria-hidden="true"></div>
    <div class="ref-glow ref-glow-cyan" aria-hidden="true"></div>
    <div class="ref-hero-grid">
      <div class="ref-hero-copy">
        <p class="ref-byline">熊飞 <span>WHISPER</span></p>
        <h1 id="hero-title"><span class="ref-title-solid">注册建筑师</span><span class="ref-title-second"><span class="ref-gradient">AIGC</span> <span class="ref-outline ref-title-qualification"><span>人工智能应用</span><span>高级工程师</span></span></span></h1>
        <p class="ref-statement"></p>
        <div class="ref-actions"><a href="#work" class="ref-button ref-button-primary" data-ref-magnetic>进入我的作品</a><a href="#about" class="ref-button ref-button-ghost" data-ref-magnetic>认识熊飞</a></div>
        <div class="ref-credentials"></div>
      </div>
      <div class="ref-hero-art">
        <figure class="ref-art-architecture" data-ref-tilt></figure>
        <figure class="ref-art-film" data-ref-tilt></figure>
        <p class="ref-art-note">空间的秩序，<br>影像的想象。</p>
      </div>
    </div>
    <div class="ref-hero-foot"><span>建筑设计与 AIGC 影像创作</span><a href="#work">向下探索</a><span>Whisper · 空间与影像</span></div>`;
  hero.querySelector('.ref-statement').textContent = originalTitle;
  hero.querySelector('.ref-credentials').append(credentials);

  function heroFigure(target, source, title, medium) {
    const link = document.createElement('a');
    link.href = source.getAttribute('href');
    if (source.target) { link.target = source.target; link.rel = 'noopener noreferrer'; }
    link.setAttribute('aria-label', source.getAttribute('aria-label'));
    const img = source.querySelector('img').cloneNode(true);
    img.removeAttribute('class'); img.sizes = '(max-width:760px) 88vw, 42vw';
    link.append(img);
    const caption = document.createElement('figcaption');
    const type = document.createElement('span'); type.textContent = medium;
    const name = document.createElement('strong'); name.textContent = title;
    caption.append(type, name); link.append(caption); target.append(link);
  }
  heroFigure(hero.querySelector('.ref-art-architecture'), architecture, heroName, '建筑设计 / 实景摄影');
  heroFigure(hero.querySelector('.ref-art-film'), film, filmName, 'AIGC 影像 / 视频号完整版');
  oldHero.replaceWith(hero);

  const work = document.createElement('section');
  work.id = 'work'; work.className = 'ref-selected'; work.setAttribute('aria-labelledby','work-title');
  work.innerHTML = `<div class="ref-section-head" data-ref-reveal><div><p class="ref-eyebrow">SELECTED WORKS</p><h2 id="work-title">精选<span class="ref-outline">作品</span></h2></div><p>从城市，走进空间。<br>让想象，停留在一帧。</p></div><div class="ref-works-grid"></div><div class="ref-works-footer"><a class="ref-button ref-button-ghost" href="#archive" data-ref-magnetic>浏览建筑档案</a><a class="ref-button ref-button-ghost" href="#image-creation" data-ref-magnetic>AIGC 图像创作</a></div>`;
  const grid = work.querySelector('.ref-works-grid');
  function card({href, image, title, category, description, external=false, cls=''}) {
    const article = document.createElement('article');
    article.className = 'ref-work-card '+cls;
    article.setAttribute('data-ref-reveal','');
    const a = document.createElement('a'); a.href = href; a.setAttribute('data-ref-tilt','');
    if (external) {a.target = '_blank'; a.rel = 'noopener noreferrer';}
    const media = document.createElement('div'); media.className = 'ref-work-media';
    image.removeAttribute('class'); image.loading = 'lazy'; image.sizes = '(max-width:760px) 88vw, 55vw';
    media.append(image);
    const copy = document.createElement('div'); copy.className = 'ref-work-copy';
    const cat = document.createElement('p'); cat.className = 'ref-work-category'; cat.textContent = category;
    const h3 = document.createElement('h3'); h3.textContent = title;
    const desc = document.createElement('p'); desc.className = 'ref-work-description'; desc.textContent = description;
    const open = document.createElement('span'); open.className = 'ref-work-open'; open.textContent = external ? '观看完整版' : '查看作品';
    copy.append(cat,h3,desc,open); a.append(media,copy); article.append(a); grid.append(article);
  }
  const courtyard = chapterPanels[0].querySelector('img').cloneNode(true);
  courtyard.src = 'assets/beta-beta-yue-life-7-1600.webp';
  courtyard.srcset = 'assets/beta-beta-yue-life-7-800.webp 800w, assets/beta-beta-yue-life-7-1600.webp 1600w';
  courtyard.width = 1600; courtyard.height = 1067; courtyard.alt = '江门粤海悦生活艺术馆实景照片，选图 7';
  card({href:architecture.getAttribute('href'),image:courtyard,title:heroName,category:'建筑设计 / 建成',description:chapterPanels[0].querySelector('.chapter-description').textContent,cls:'ref-card-wide'});
  card({href:butterfly.getAttribute('href'),image:butterfly.querySelector('img').cloneNode(true),title:butterfly.querySelector('h3').textContent,category:'AIGC 图像 / 材质实验',description:butterfly.querySelector('img').alt,cls:'ref-card-portrait'});
  card({href:film.getAttribute('href'),image:film.querySelector('img').cloneNode(true),title:filmName,category:'AIGC 影像',description:'土楼与建造记忆',external:true,cls:'ref-card-film'});
  const street = chapterPanels[1];
  card({href:street.querySelector('a').getAttribute('href'),image:street.querySelector('img').cloneNode(true),title:street.querySelector('[data-chapter-project]>span').textContent,category:'建筑设计 / 建成',description:street.querySelector('.chapter-description').textContent,cls:'ref-card-wide ref-card-street'});
  oldWork.replaceWith(work);
  document.querySelector('#site-nav a[href="#work"]').textContent = '精选作品';
  const cursor = document.createElement('div');cursor.className='ref-cursor';cursor.setAttribute('aria-hidden','true');document.body.append(cursor);

})();
