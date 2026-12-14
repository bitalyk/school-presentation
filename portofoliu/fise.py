# ---- Fișele de asistență refăcute după jurnalul din fotografie (7 lecții) + modificările legate ----
from reportlab.platypus import Paragraph, Table, TableStyle
from reportlab.lib.styles import ParagraphStyle
from reportlab.lib.enums import TA_CENTER, TA_JUSTIFY
from reportlab.lib import colors
from reportlab.pdfbase.pdfmetrics import registerFontFamily
pdfmetrics.registerFont(TTFont('San', D+'LiberationSans-Regular.ttf'))
pdfmetrics.registerFont(TTFont('SanB', D+'LiberationSans-Bold.ttf'))
registerFontFamily('Ser',normal='Ser',bold='SerB',italic='Ser',boldItalic='SerB')
registerFontFamily('San',normal='San',bold='SanB',italic='San',boldItalic='SanB')
WHITE=(1,1,1); GREY=(0.9529,0.9529,0.9529)
def box(c,x0,top,x1,bot,col=WHITE):
    c.setFillColorRGB(*col); c.rect(x0,H-bot,x1-x0,bot-top,stroke=0,fill=1); c.setFillColorRGB(0,0,0)
def flow(c,f,x,top,w):
    _,h=f.wrapOn(c,w,1000); f.drawOn(c,x,H-top-h); return top+h
def footer(c,n):
    box(c,295,779,345,797); c.setFont('San',11); c.drawCentredString(319,H-(782.8+0.905*11),str(n))

st=lambda **k: ParagraphStyle('x',**({'fontName':'Ser','fontSize':10,'leading':11.5}|k))
S_CELL=st(); S_HEAD=st(fontSize=9,leading=10.5,alignment=TA_CENTER); S_PAR=st(fontSize=11,leading=14.5)
S_SUBJ=st(fontSize=11,leading=12.6)
COLX={'F':449.4,'B':476.4,'S':502.2}
SRCPDF=pdfplumber.open(SRC)

def fisa_ops(tpl,off,nr,d,new):
    pg=SRCPDF.pages[tpl]
    xs=[ch for ch in pg.chars if ch['text']=='X' and ch['x0']>430]
    def f(c):
        # titlul
        box(c,150,56+off,490,72.2+off); c.setFont('SerB',12); c.drawCentredString(318.95,H-(58.5+off+0.891*12),f'FIȘA DE ASISTENȚĂ LA ORE nr. {nr}')
        # rândul de date
        for a,b in [(80.5,148.4),(149.4,248.1),(249.1,346.8),(347.8,465.4),(466.4,566.5)]: box(c,a,87.3+off,b,103.3+off)
        c.setFont('Ser',11); yb=H-(90.4+off+0.891*11)
        for x,v in [(85.2,d['data']),(151.5,MENT),(352.5,d['clasa']),(471,'Fizică. Astronomie')]: c.drawString(x,yb,v)
        # calificativele
        cols=d['cod'].replace(' ','')
        for ch,col in zip(xs,cols):
            box(c,ch['x0']-1,ch['top']-0.5,ch['x1']+1,ch['top']+10)
            c.setFont('Ser',10); c.drawString(COLX[col],H-ch['top']-8.91,'X')
        # eticheta greșită „e)/i) Igiena” -> „a) Igiena”
        lab=[l for l in pg.extract_text_lines() if 'Igiena' in l['text']][0]
        I=[ch for ch in lab['chars'] if ch['text']=='I'][0]
        box(c,lab['x0']-0.5,lab['top']-0.5,I['x0']-0.3,lab['bottom'],GREY)
        c.setFont('Ser',9); c.drawRightString(I['x0']-2.2,H-(lab['top']+0.891*9),'a)')
        if new:
            box(c,78,104.5+off,580,137.4+off)
            flow(c,Paragraph(f"<b>Subiectul lecției:</b> {d['subiect']}  <b>Tipul lecției:</b> {d['tip']}",S_SUBJ),85.2,107+off,470)
            box(c,70,413.5+off,598,778)
            P=lambda t,s=S_CELL: Paragraph(t,s)
            rows=[[P('Etapele lecției / durata',S_HEAD),P('Activitatea profesorului',S_HEAD),P('Activitatea elevilor',S_HEAD)]]+[[P(a),P(b),P(e)] for a,b,e in d['etape']]
            t=Table(rows,colWidths=[171.5-76.3,377.1-171.5,574.2-377.1])
            t.setStyle(TableStyle([('GRID',(0,0),(-1,-1),0.5,colors.black),('VALIGN',(0,0),(-1,-1),'TOP'),('LEFTPADDING',(0,0),(-1,-1),4),('RIGHTPADDING',(0,0),(-1,-1),4),('TOPPADDING',(0,0),(-1,-1),2),('BOTTOMPADDING',(0,0),(-1,-1),3)]))
            y=flow(c,t,76.3,417.5+off,500)+3
            for k,v in [('Mijloace de învățământ utilizate:',d['mijloace']),('Metode utilizate:',d['metode']),('Stilul didactic:',d['stil'])]:
                y=flow(c,Paragraph(f'<b>{k}</b> {v}',S_PAR),85.2,y,467)
            ev,am=d['evid'],d['amel']; n=max(len(ev),len(am))
            rows=[[P('Aspecte/situaţii/atitudini de evidenţiat',S_HEAD),P('Aspecte/situaţii/atitudini de ameliorat/de corectat',S_HEAD)]]+[[P(ev[k] if k<len(ev) else ''),P(am[k] if k<len(am) else '')] for k in range(n)]
            t=Table(rows,colWidths=[320.4-76.3,589.7-320.4])
            t.setStyle(TableStyle([('GRID',(0,0),(-1,-1),0.5,colors.black),('VALIGN',(0,0),(-1,-1),'TOP'),('TOPPADDING',(0,0),(-1,-1),2),('BOTTOMPADDING',(0,0),(-1,-1),4)]))
            y=flow(c,t,76.3,y+1,520)
            assert y<770,(nr,y)
        footer(c,8+nr)
    return f

FISE=[
 dict(tpl=8,off=27.6,new=False,data='30.11.2026',clasa='a X-a real',cod='FFBFBFSBB FBFB'),
 dict(tpl=12,off=0,new=True,data='01.12.2026',clasa='a X-a uman',cod='FFBFBBFBF FBBF',
  subiect='Mișcarea rectilinie uniform variată. Accelerația.',tip='lecție de formare a cunoștințelor noi.',
  etape=[('Moment organizatoric (2 min)','Salută elevii, verifică prezența și pregătirea pentru lecție.','Se pregătesc pentru lecție.'),
   ('Evocare (8 min)','Întrebări despre mișcarea uniformă și viteză; propune exemple: pornirea autobuzului, frânarea bicicletei.','Răspund, compară mișcările din exemple, formulează întrebări.'),
   ('Realizarea sensului (22 min)','Introduce noțiunea de accelerație, formula a = (v − v₀)/t și unitatea m/s²; demonstrează mișcarea unei bile pe un jgheab înclinat; construiește graficul v(t).','Observă experimentul, notează definițiile, completează tabelul cu măsurări și construiesc graficul vitezei.'),
   ('Reflecție (8 min)','Propune exerciții simple de calcul al accelerației și al vitezei.','Rezolvă exercițiile în perechi, compară rezultatele.'),
   ('Extindere (5 min)','Apreciază activitatea, anunță tema: paragraful studiat, două exerciții de la final.','Notează tema, adresează întrebări.')],
  mijloace='jgheab înclinat, bilă, cronometru, riglă, proiector, prezentare electronică, manualul.',
  metode='conversația euristică, explicația, demonstrația, exercițiul, lucrul în perechi.',
  stil='democratic, accesibil; profesorul pornește de la exemple din viața cotidiană.',
  evid=['Explicații clare, adaptate profilului umanist.','Exemple din transport și sport.'],
  amel=['Unii elevi au dificultăți la transformarea unităților și la calcule.','Graficul v(t) a fost construit în grabă la finalul etapei.']),
 dict(tpl=12,off=0,new=True,data='02.12.2026',clasa='a XI-a uman',cod='BFFFBFBFB FFBB',
  subiect='Ecuația de stare a gazului ideal.',tip='lecție de formare a cunoștințelor noi.',
  etape=[('Moment organizatoric (2 min)','Verifică prezența și pregătirea elevilor.','Se pregătesc pentru lecție.'),
   ('Actualizarea cunoștințelor (8 min)','Întrebări despre parametrii de stare (p, V, T) și cantitatea de substanță; verifică tema.','Răspund oral, explică mărimile fizice și unitățile lor.'),
   ('Predarea noului material (20 min)','Deduce ecuația pV = νRT pornind de la exemple (pompa de bicicletă, balonul încălzit); explică sensul constantei universale a gazelor.','Notează ecuația, analizează exemplele, completează schema „parametri – stare”.'),
   ('Consolidare (10 min)','Propune probleme de calcul și întrebări calitative (de ce se umflă un balon lăsat la soare).','Rezolvă probleme în perechi, explică fenomene cotidiene.'),
   ('Evaluare și tema (5 min)','Apreciază răspunsurile, anunță tema: paragraful studiat, problemele de la final.','Notează tema.')],
  mijloace='seringă, balon, prezentare electronică, tabla, manualul, fișe de lucru.',
  metode='explicația, conversația, demonstrația, exercițiul, lucrul în perechi.',
  stil='democratic, explicativ.',
  evid=['Exemple din viața cotidiană ușor de înțeles.','Demonstrația cu seringa și balonul.'],
  amel=['Puțini elevi au rezolvat independent problemele.','Ar fi utile sarcini diferențiate pentru profilul umanist.']),
 dict(tpl=12,off=0,new=True,data='03.12.2026',clasa='a XII-a real',cod='FFFFBFFBB FBFB',
  subiect='Interferența luminii. Experiența lui Young.',tip='lecție de formare a cunoștințelor noi.',
  etape=[('Moment organizatoric (2 min)','Verifică prezența și pregătirea elevilor.','Se pregătesc pentru lecție.'),
   ('Evocare (7 min)','Întrebări despre undele mecanice și interferența lor; arată culorile unei pelicule de săpun.','Își amintesc condițiile de interferență, formulează ipoteze despre apariția culorilor.'),
   ('Realizarea sensului (23 min)','Explică coerența undelor, condițiile de maxim și minim; prezintă experiența lui Young și deduce formula interfranjei i = λD/d; demonstrează franjele cu un laser și o fantă dublă.','Observă tabloul de interferență, notează formulele, măsoară interfranja și calculează lungimea de undă.'),
   ('Reflecție (8 min)','Propune probleme de calcul și explicarea culorilor peliculelor subțiri.','Rezolvă problemele, explică fenomenele observate.'),
   ('Extindere (5 min)','Anunță tema: paragraful studiat, problemele de la final; mini-cercetare „Interferența în natură și tehnică”.','Notează tema.')],
  mijloace='laser, fantă dublă, ecran, riglă, peliculă de săpun, proiector, simulare interactivă.',
  metode='demonstrația, explicația, conversația euristică, problematizarea, experimentul frontal.',
  stil='democratic, investigativ.',
  evid=['Experimentul cu laserul a trezit interesul elevilor.','Elevii au măsurat singuri interfranja.','Legătura cu tehnologiile moderne.'],
  amel=['Deducerea formulei interfranjei a fost prea rapidă.','Regulile de securitate la lucrul cu laserul trebuiau amintite.']),
 dict(tpl=12,off=0,new=False,data='03.12.2026',clasa='a X-a real',cod='FFFFFFBFB FFBF'),
 dict(tpl=16,off=0,new=False,data='04.12.2026',clasa='a X-a real',cod='FFBFBFBBF BFFB'),
 dict(tpl=12,off=0,new=True,data='05.12.2026',clasa='a XI-a uman',cod='BFBFFBSFB BFFB',
  subiect='Procesele izoterm, izobar și izocor. Rezolvarea problemelor.',tip='lecție de formare a capacităților de aplicare.',
  etape=[('Moment organizatoric (2 min)','Verifică prezența.','Se pregătesc pentru lecție.'),
   ('Actualizarea cunoștințelor (8 min)','Întrebări despre ecuația de stare; completarea unui tabel cu legile Boyle–Mariotte, Gay-Lussac și Charles.','Completează tabelul, formulează legile.'),
   ('Rezolvarea problemelor (25 min)','Rezolvă la tablă o problemă-model; explică graficele proceselor în coordonatele p–V, V–T, p–T; propune probleme pe niveluri.','Rezolvă probleme individual și la tablă, construiesc graficele proceselor.'),
   ('Evaluare (7 min)','Propune un test scurt cu 3 itemi.','Rezolvă testul individual.'),
   ('Tema (3 min)','Anunță tema diferențiată.','Notează tema.')],
  mijloace='tabla, culegere de probleme, fișe cu sarcini pe niveluri, prezentare cu graficele proceselor.',
  metode='exercițiul, rezolvarea de probleme, analiza graficelor, munca independentă.',
  stil='democratic, diferențiat.',
  evid=['Sarcini pe niveluri de dificultate.','Analiza graficelor proceselor.'],
  amel=['Unii elevi confundă graficele proceselor izobar și izocor.','Ritmul a fost prea rapid pentru elevii cu rezultate mai slabe.']),
]

# ---- pagina 4: agenda refăcută ----
AG=[('30.11.2026','(luni)',['Prezentarea la instituția de învățământ: cunoașterea administrației și a profesorului-mentor.','Instructajul privind securitatea și sănătatea în muncă și regulamentul intern al instituției.','Familiarizarea cu structura instituției, orarul sunetelor și orarul lecțiilor.','Asistarea la lecția de fizică din clasa a X-a real.'],['Instructaj SSM efectuat.','Fișa nr. 1.']),
 ('01.12.2026','(marți)',['Studierea curriculumului la disciplina Fizică. Astronomie, a manualelor și a materialelor didactice.','Analiza proiectării didactice de lungă durată la fizică (clasa a X-a).','Asistarea la lecția de fizică din clasa a X-a uman.'],['Fișa nr. 2.']),
 ('02.12.2026','(miercuri)',['Asistarea la lecția de fizică din clasa a XI-a uman; observarea metodelor și mijloacelor didactice.','Studierea proiectului didactic al lecției „Principiul fundamental al dinamicii” (clasa a X-a).','Observarea elevilor clasei a X-a la lecții și în pauze.'],['Fișa nr. 3.']),
 ('03.12.2026','(joi)',['Asistarea la lecțiile de fizică din clasele a XII-a real și a X-a real.','Familiarizarea cu documentele școlare (catalogul clasei) și cu modul de evaluare a elevilor.','Elaborarea caracteristicii psihopedagogice a unui elev din clasa a X-a.'],['Fișele nr. 4–5.']),
 ('04.12.2026','(vineri)',['Asistarea la lecția de fizică din clasa a X-a real.','Analiza detaliată a proiectului didactic de scurtă durată.','Discuție de totalizare cu mentorul; semnarea fișelor de asistență.'],['Fișa nr. 6.']),
 ('05.12.2026','(sâmbătă)',['Asistarea la lecția de fizică din clasa a XI-a uman.','Completarea registrului și a portofoliului de practică.','Elaborarea raportului privind activitatea din perioada practicii; pregătirea prezentării electronice pentru examenul de practică.'],['Fișa nr. 7.','Lucru individual.'])]
def p4(c):
    box(c,70,90,600,770)
    sa=st(fontName='San',fontSize=11,leading=13.2,spaceAfter=3); sw=st(fontName='SanB',fontSize=11,leading=13.2,alignment=TA_CENTER,textColor=colors.white)
    rows=[[Paragraph('Data',sw),Paragraph('Descrierea activității',sw),Paragraph('Observații',sw)]]
    for dt,zi,act,obs in AG:
        rows.append([Paragraph(f'{dt}<br/>{zi}',sw),[Paragraph(a,sa) for a in act],[Paragraph(o,sa) for o in obs]])
    DB=colors.Color(0.3098,0.5059,0.7412); L1=colors.Color(0.7216,0.8,0.8941); L2=colors.Color(0.8588,0.898,0.945)
    sty=[('BACKGROUND',(0,0),(-1,0),DB),('BACKGROUND',(0,1),(0,-1),DB),('VALIGN',(0,0),(-1,-1),'TOP'),('LINEBELOW',(0,0),(-1,-1),0.8,colors.white),('LINEAFTER',(0,0),(-1,-1),0.8,colors.white),('TOPPADDING',(0,0),(-1,-1),3),('BOTTOMPADDING',(0,0),(-1,-1),2)]
    for r in range(1,len(rows)): sty.append(('BACKGROUND',(1,r),(-1,r),L1 if r%2 else L2))
    t=Table(rows,colWidths=[154.6-79.7,458.1-154.6,558.1-458.1]); t.setStyle(TableStyle(sty))
    assert flow(c,t,79.7,94.3,480)<770
ops.setdefault(3,[]).append(p4)

# ---- înlocuiri de cuvinte și paragrafe ----
def repl(pn,old,new,size,font='Ser',k=0):
    pg=SRCPDF.pages[pn-1]; m=pg.search(old,regex=False)[k]
    size=m['chars'][0]['size']
    def f(c):
        box(c,m['x0']-0.3,m['top']-0.3,m['x1']+0.3,m['bottom']+0.5)
        c.setFont(font,size); c.drawString(m['chars'][0]['x0'],m['chars'][0]['matrix'][5],new)
    ops.setdefault(pn-1,[]).append(f)
repl(6,'Asistarea la 10 lecții de fizică și','Asistarea la 7 lecții de fizică și',11)
repl(6,'04.12.2026','05.12.2026',11,k=0); repl(6,'04.12.2026','05.12.2026',11,k=1)
repl(7,'școlară mijlocie și mare','școlară mare',11)
repl(29,'02.12.2026','03.12.2026',11)

def repara(pn,start,nlines,text,size=12,lead=15.85,L=85.2,R=552.6,IND=113.5):
    pg=SRCPDF.pages[pn-1]; ls=pg.extract_text_lines()
    k=[i for i,l in enumerate(ls) if l['text'].startswith(start)][0]
    tops=[l['top'] for l in ls[k:k+nlines]]
    def f(c):
        box(c,80,tops[0]-1,560,tops[-1]+size+1.5)
        w=lambda s: pdfmetrics.stringWidth(s,'Ser',size)
        lines=[];cur=[]
        for wd in text.split():
            x0=IND if not lines else L
            if cur and w(' '.join(cur+[wd]))>R-x0: lines.append(cur);cur=[wd]
            else: cur.append(wd)
        lines.append(cur); assert len(lines)<=nlines,(pn,len(lines))
        c.setFont('Ser',size)
        for i,ln in enumerate(lines):
            x0=IND if i==0 else L; y=H-(tops[0]+0.891*size)-i*lead
            if i==len(lines)-1: c.drawString(x0,y,' '.join(ln)); continue
            gap=(R-x0-sum(w(t) for t in ln))/(len(ln)-1); x=x0
            for t in ln: c.drawString(x,y,t); x+=w(t)+gap
    ops.setdefault(pn-1,[]).append(f)
repara(8,'Asistând la lecții',4,'Asistând la lecții în clasele a X-a – a XII-a, am observat cum se îmbină explicația, experimentul demonstrativ, rezolvarea problemelor și lucrul în grup și cât de important este ca elevii să fie implicați activ la fiecare etapă a lecției. Am înțeles că o lecție reușită începe cu obiective clare și cu o bună cunoaștere a particularităților elevilor.')
repara(33,'O parte importantă',8,'O parte importantă a practicii a constituit-o asistarea la lecții. Am asistat la 7 lecții de fizică în clasele a X-a (profil real și umanist), a XI-a (profil umanist) și a XII-a (profil real): lecții de formare a cunoștințelor noi și lecții de formare a capacităților de aplicare. Pentru fiecare lecție am completat fișa de asistență, în care am analizat structura lecției, activitatea profesorului și a elevilor, metodele și mijloacele didactice, precum și aspectele reușite și cele care pot fi îmbunătățite. Am observat că profesorul îmbină explicația cu experimentul demonstrativ și cu simulările pe calculator, iar la lecțiile de rezolvare a problemelor folosește algoritmi clari și sarcini diferențiate.')

# ---- asamblare ----
wr=PdfWriter()
def render(page,fs):
    buf=io.BytesIO(); c=canvas.Canvas(buf,pagesize=(float(page.mediabox.width),float(page.mediabox.height)))
    for f in fs: f(c)
    c.save(); buf.seek(0); page.merge_page(PdfReader(buf).pages[0]); return page
for i in range(8):
    wr.add_page(render(PdfReader(SRC).pages[i],ops.get(i,[])))
for nr,d in enumerate(FISE,1):
    wr.add_page(render(PdfReader(SRC).pages[d['tpl']],[fisa_ops(d['tpl'],d['off'],nr,d,d['new'])]))
for i in range(18,len(PdfReader(SRC).pages)):
    wr.add_page(render(PdfReader(SRC).pages[i],ops.get(i,[])+[lambda c,n=i+1-3: footer(c,n)]))
wr.write(OUT)
