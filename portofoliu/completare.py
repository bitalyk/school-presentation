import io, sys
from pypdf import PdfReader, PdfWriter
from reportlab.pdfgen import canvas
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
D='/usr/share/fonts/truetype/liberation/'
pdfmetrics.registerFont(TTFont('Ser', D+'LiberationSerif-Regular.ttf'))
pdfmetrics.registerFont(TTFont('SerB', D+'LiberationSerif-Bold.ttf'))
H=841.889763779528
SRC, OUT = sys.argv[1], sys.argv[2]

STUD='Proca Vitalie'
INST='Liceul Teoretic „European”'
INST_ORAS=INST+' din mun. Chișinău'
ADR=INST+', str. Iablocikin 2, mun. Chișinău'
CAT='Catedra Matematică și Fizică'

def base(top,size): return H-(top+0.891*size)  # baseline in PDF coords
ops={}  # page index -> list of callables(c)
def txt(pn,x,top,size,s,font='Ser'):
    ops.setdefault(pn-1,[]).append(lambda c: (c.setFont(font,size), c.drawString(x+3,base(top,size)+1.5,s)))

# Coperte: Portofoliu (1), Registru (5), Raport (32)
for pn,(t_stud,t_adr,t_cat) in {1:(414.3,594.2,716.7),5:(355.6,551.1,704.1),32:(384.4,564.3,686.8)}.items():
    txt(pn,193.7,t_stud,14,STUD)
    txt(pn,162.5,t_stud+57.0,14,'Fizică și Matematică')
    txt(pn,85.2,t_adr,14,ADR)
    txt(pn,85.2 if pn!=5 else 88.7,t_cat,14,CAT)
# Instituția
for pn,top in [(22,142.5),(24,203.2),(29,103.8)]:
    txt(pn,139.4,top,12,INST_ORAS)
# Stagiar
for pn,top in [(23,158.7),(28,766.8),(31,654.7),(33,712.6)]:
    txt(pn,245.6,top,12,STUD)
# Raport p.33: instituția
txt(33,85.2,104.8,12,INST_ORAS)

# Profesor-mentor: Postolachi V.
MENT='Postolachi V.'
txt(9,150,118.0,11,MENT)
for pn in range(10,19): txt(pn,150,90.4,11,MENT)
for pn,top in [(1,643.2),(5,624.6),(32,613.3)]: txt(pn,85.2,top,14,MENT)
txt(33,85.2,120.7,12,MENT)
txt(24,136.1,187.3,12,MENT); txt(29,136.1,154.4,12,MENT)

# Pagina 8: secțiunea C rescrisă (masculin + nume + instituție)
paras=[
 (96.4, 'Studentul '+STUD+' a efectuat stagiul de practică de inițiere la '+INST_ORAS+' în perioada 30.11.2026–05.12.2026. Pe parcursul practicii a dat dovadă de disciplină, punctualitate și responsabilitate, a respectat regulamentul intern al instituției și normele de securitate și sănătate în muncă.', 4),
 (163.8,'Studentul s-a familiarizat cu documentele școlare și cu proiectarea didactică la fizică, a asistat la 10 lecții de fizică în clasele a VI-a – a X-a, pe care le-a analizat în fișele de asistență, a studiat proiectarea de lungă durată și un proiect didactic de scurtă durată. Analizele realizate sunt corecte, argumentate și demonstrează capacitatea de a observa structura lecției, metodele și mijloacele didactice utilizate.', 5),
 (247.05,'În relațiile cu elevii și cu cadrele didactice a fost politicos, comunicativ și deschis la recomandări. A manifestat interes pentru profesia de profesor de fizică, pentru experimentul didactic și pentru utilizarea tehnologiilor digitale la lecții. Recomandăm continuarea formării competențelor de proiectare și de conducere a lecției în cadrul practicii pedagogice următoare.', 4),
]
L,R,IND,LEAD,FS=85.2,552.6,113.5,15.85,12
def p8(c):
    c.setFillColorRGB(1,1,1); c.rect(80,H-300,480,300-84,stroke=0,fill=1); c.setFillColorRGB(0,0,0)
    c.setFont('Ser',FS)
    w=lambda s: pdfmetrics.stringWidth(s,'Ser',FS)
    for btop,text,maxl in paras:
        words=text.split(); lines=[]; cur=[]; 
        for wd in words:
            x0=IND if not lines else L
            if cur and w(' '.join(cur+[wd]))>R-x0: lines.append(cur); cur=[wd]
            else: cur.append(wd)
        lines.append(cur)
        assert len(lines)<=maxl,(len(lines),text[:30])
        for i,ln in enumerate(lines):
            x0=IND if i==0 else L; y=H-btop-i*LEAD
            if i==len(lines)-1: c.drawString(x0,y,' '.join(ln)); continue
            gap=(R-x0-sum(w(t) for t in ln))/(len(ln)-1); x=x0
            for t in ln: c.drawString(x,y,t); x+=w(t)+gap
ops.setdefault(7,[]).append(p8)

# Fișele de asistență p.9–18: calificative diversificate (F=F.B, B=B., S=Satisf.)
import pdfplumber
COLX={'F':449.4,'B':476.4,'S':502.2}
NOI={9:'FFBFBFSBB FBFB',10:'BFFFBBFBF FBBF',11:'FFBFFFBBB FFBB',12:'BFFFBFBFB FBFS',13:'FFFFFFBFB FFBF',
     14:'BFBFBBFBF FFBB',15:'FFBFFFFBB BFBF',16:'BFFFBBSFB FBFB',17:'FFBFBFBBF BFFB',18:'FBBFFFFBB BFFB'}
_pdf=pdfplumber.open(SRC)
def _mk(xs,cols):
    def f(c):
        c.setFont('Ser',10)
        for ch,col in zip(xs,cols):
            if abs(ch['x0']-COLX[col])<1: continue
            c.setFillColorRGB(1,1,1); c.rect(ch['x0']-1,H-ch['top']-10.5,ch['x1']-ch['x0']+2,11,stroke=0,fill=1)
            c.setFillColorRGB(0,0,0); c.drawString(COLX[col],H-ch['top']-8.91,'X')
    return f
for pn,code in NOI.items():
    cols=code.replace(' ','')
    xs=[c for c in _pdf.pages[pn-1].chars if c['text']=='X' and c['x0']>430]
    assert len(xs)==len(cols)==13
    ops.setdefault(pn-1,[]).append(_mk(xs,cols))

# Pagina 2: orarul sunetelor + orarul clasei a X-a (după fotografie)
SUN=[('1','08:30','09:15'),('2','09:25','10:10'),('3','10:25','11:10'),('4','11:30','12:15'),('5','12:25','13:10'),('6','13:25','14:05'),('7','14:15','15:00')]
ORE=['8.30','9.25','10.25','11.30','12.25','13.25','14.15']
ORAR=[['Matematică','Fizică. Astr.','Fizică. Astr.','Biologie','Geografie','Geografie',''],
      ['Istorie','Istorie','Informatică','Ed. fizică','Ed. fizică','Matematică',''],
      ['L. engleză','L. engleză','Matematică','Matematică','L. română','L. română',''],
      ['L. engleză','Ed. p/u societate','Fizică. Astr.','Matematică','Ed. echit. gen','Chimie','Biologie'],
      ['Chimie','L. română','Dezv. personală','Informatică','Chimie','L. română','']]
def p2(c):
    T=lambda t: H-t
    c.setFillColorRGB(1,1,1); c.rect(70,T(365),500,365-76,stroke=0,fill=1); c.setFillColorRGB(0,0,0)
    c.setLineWidth(0.6)
    # orarul sunetelor
    X=[190,260,350,440]; y0=84; rh=16
    c.setFont('SerB',10.5)
    for i,h in enumerate(['Lecția','Început','Sfârșit']): c.drawCentredString((X[i]+X[i+1])/2,T(y0+11.5),h)
    c.setFont('Ser',10.5)
    for r,row in enumerate(SUN):
        for i,v in enumerate(row): c.drawCentredString((X[i]+X[i+1])/2,T(y0+rh*(r+1)+11.5),v)
    for k in range(9): c.line(X[0],T(y0+rh*k),X[-1],T(y0+rh*k))
    for x in X: c.line(x,T(y0),x,T(y0+rh*8))
    # orarul lecțiilor
    c.setFont('SerB',11); c.drawCentredString(318.9,T(237),'ORARUL LECȚIILOR CLASEI a X-a')
    CX=[80,134.1,217.4,301.5,386.8,470,554.3]; ty=248; hh=34; rr=23.75
    c.setFont('SerB',10)
    c.drawString(84,T(ty+14),'Orarul'); c.drawString(84,T(ty+26),'sunetelor')
    for i,d in enumerate(['LUNI','MARȚI','MIERCURI','JOI','VINERI']): c.drawCentredString((CX[i+1]+CX[i+2])/2,T(ty+21),d)
    for r,o in enumerate(ORE):
        yb=ty+hh+rr*r+15.5
        c.setFont('SerB',10); c.drawString(84,T(yb),o)
        c.setFont('Ser',10)
        for d in range(5):
            if ORAR[d][r]: c.drawCentredString((CX[d+1]+CX[d+2])/2,T(yb),ORAR[d][r])
    yend=ty+hh+rr*7
    for y in [ty,ty+hh]+[ty+hh+rr*k for k in range(1,8)]: c.line(CX[0],T(y),CX[-1],T(y))
    for x in CX: c.line(x,T(ty),x,T(yend))
ops.setdefault(1,[]).append(p2)

# Pagina 3: lista elevilor clasei a X-a (23 de elevi, nume inventate)
ELEVI=['Arnaut Daniela','Bălan Cristian','Botnaru Alexandra','Ceban Mihai','Cojocaru Ana-Maria','Croitoru Victor',
 'Donică Iulia','Gheorghiță Andrei','Grosu Ecaterina','Lungu Nicolae','Moraru Elena','Munteanu Dan','Negru Cătălina',
 'Popa Alexandru','Rotaru Mihaela','Rusu Ion','Sârbu Valeria','Spătaru Denis','Stratan Gabriela','Țurcanu Maxim',
 'Ursu Sofia','Vrabie Eugen','Zaharia Nicoleta']
def p3(c):
    us=[ch for ch in _pdf.pages[2].chars if ch['text']=='_']
    c.setFillColorRGB(1,1,1); c.rect(us[0]['x0'],H-72,us[-1]['x1']-us[0]['x0']+1,14,stroke=0,fill=1); c.setFillColorRGB(0,0,0)
    c.setFont('SerB',11); c.drawString(us[0]['x0']+1,H-(58.3+0.891*11)+1.6,'a X-a')
    c.setFont('Ser',10)
    for i,n in enumerate(ELEVI):
        assert pdfmetrics.stringWidth(n,'Ser',10)<86
        c.drawString(111.5,H-(169.7+13.75*(i+1))+3.3,n)
ops.setdefault(2,[]).append(p3)

r=PdfReader(SRC); wr=PdfWriter()
for i,page in enumerate(r.pages):
    if i in ops:
        buf=io.BytesIO(); c=canvas.Canvas(buf,pagesize=(float(page.mediabox.width),float(page.mediabox.height)))
        for f in ops[i]: f(c)
        c.save(); buf.seek(0); page.merge_page(PdfReader(buf).pages[0])
    wr.add_page(page)
wr.write(OUT)
