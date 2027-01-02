// The works. Yours: { id, name, kind, text, src: 'pictures/x.jpg', film: 'pictures/x.mp4', at: [.5, .4], zoom: 1 }
// colour and ink are only for a design that takes its ground from the front picture.
// These pictures are drawn here only so that the folder holds no images.
const draw = (ground, ink, shape) => { const c = Object.assign(document.createElement('canvas'), { width: 1200, height: 900 }), x = c.getContext('2d'); x.fillStyle = ground; x.fillRect(0, 0, 1200, 900); x.fillStyle = ink; x.beginPath(); shape(x); x.fill('evenodd'); return c.toDataURL('image/jpeg', .9); };
export const works = [
  ['one', '#c8472b', '#f3d9b1', x => x.arc(600, 450, 250, 0, 7)], ['two', '#d9d9d4', '#1b1b1b', x => x.rect(430, 210, 340, 480)], ['three', '#1f3fd1', '#cfe0ff', x => { x.arc(600, 450, 270, 0, 7); x.arc(600, 450, 150, 0, 7); }],
  ['four', '#16211c', '#e5b84b', x => { x.moveTo(600, 190); x.lineTo(880, 690); x.lineTo(320, 690); }], ['five', '#efe6d8', '#a8324a', x => { x.arc(470, 450, 190, 0, 7); x.rect(660, 260, 200, 380); }], ['six', '#5a3a66', '#f1c6d6', x => x.ellipse(600, 450, 330, 170, -.5, 0, 7)],
].map(([id, a, b, shape]) => ({ id, name: 'Work ' + id, kind: 'What it is', text: 'One to three sentences about it.', colour: a, ink: b, src: draw(a, b, shape) }));
