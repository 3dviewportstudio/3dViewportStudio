"""Un estilo de título distinto por demo: una sola pieza de texto con tipografía y posición propias."""
P = "body:not(.portrait) "
def T(font, spec, css, case, w): return dict(font=font, spec=spec, css=P+css+P+".gw2{display:none}", tok={"gw-case":case,"gw-weight":str(w)})

TITLES = {
 'clinisport-barcelona': T('Unbounded', 'wght@800', '.stage:not(.stage-front){z-index:4}.gw1{left:70px;top:150px;font-size:112px;letter-spacing:-.05em}', 'uppercase', 800),
 'podologia-condal': T('Cormorant Garamond', 'ital,wght@1,600', '.gw1{left:300px;top:80px;font-size:300px;font-style:italic;letter-spacing:-.02em}', 'none', 600),
 'veterinae': T('Bricolage Grotesque', 'wght@800', '.gw1{left:60px;top:120px;font-size:200px;letter-spacing:-.06em}', 'lowercase', 800),
 'osteopatia-santiago-gil': T('Instrument Serif', 'ital@0;1', '.gw1{left:40px;top:170px;font-size:150px;letter-spacing:-.03em;font-style:italic}', 'none', 400),
 'tallers-angel': T('Anton', '', '.gw1{left:30px;top:640px;font-size:190px;letter-spacing:.01em}', 'uppercase', 400),
 'carpinteria-el-madero': T('Abril Fatface', '', '.gw1{left:60px;top:620px;font-size:205px;letter-spacing:-.01em}', 'none', 400),
 'fontanero-oliva': T('Rubik Mono One', '', '.gw1{left:60px;top:100px;font-size:92px;letter-spacing:.02em;writing-mode:vertical-rl}', 'uppercase', 400),
 'electricista-marco-antonio': T('Big Shoulders Display', 'wght@900', '.stage:not(.stage-front){z-index:4}.gw1{left:120px;top:130px;font-size:185px;line-height:.9;color:transparent!important;-webkit-text-stroke:3px rgba(255,248,224,.95);letter-spacing:.02em}', 'uppercase', 900),
 'tapiceria-lo-ar': T('Bodoni Moda', 'ital,wght@1,700', '.gw1{left:40px;top:140px;font-size:135px;font-style:italic;letter-spacing:-.02em}', 'none', 700),
 'movil-i-care': T('Chivo', 'wght@900', '.gw1{left:80px;top:560px;font-size:270px;letter-spacing:-.07em;line-height:.8}', 'lowercase', 900),
 'zapateria-rapido-mancha': T('Archivo Black', '', '.gw1{left:60px;top:110px;font-size:122px;letter-spacing:-.04em;transform:rotate(-4deg);line-height:.9;width:560px;white-space:normal;text-align:left}', 'uppercase', 400),
 'pintura-arts-kromia': T('Permanent Marker', '', '.gw1{left:130px;top:130px;font-size:150px;transform:rotate(-5deg)}', 'none', 400),
 'cerrajeria-rapido-cesar': T('Stardos Stencil', 'wght@700', '.gw1{left:70px;top:200px;font-size:128px;letter-spacing:.02em;line-height:.95;width:440px;white-space:normal}', 'uppercase', 700),
 'afilado-servi-rapit': T('League Gothic', '', '.gw1{left:60px;top:150px;font-size:240px;letter-spacing:.01em}', 'uppercase', 400),
 'tapiceria-bh': T('Fraunces', 'ital,wght@1,900', '.gw1{left:40px;top:220px;font-size:112px;font-style:italic;letter-spacing:-.04em}', 'none', 900),
}
JOIN = {'tallers-angel':' ','movil-i-care':' ','zapateria-rapido-mancha':' ','cerrajeria-rapido-cesar':' ','afilado-servi-rapit':' ','pintura-arts-kromia':'-'}
