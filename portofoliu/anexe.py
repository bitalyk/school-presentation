import sys
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, PageBreak, Table, TableStyle
from reportlab.lib.styles import ParagraphStyle
from reportlab.lib.enums import TA_CENTER, TA_JUSTIFY, TA_RIGHT
from reportlab.lib.pagesizes import A4
from reportlab.lib import colors
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.pdfbase.pdfmetrics import registerFontFamily
D='/usr/share/fonts/truetype/liberation/'
for n,f in [('Ser','Regular'),('SerB','Bold'),('SerI','Italic'),('SerBI','BoldItalic')]: pdfmetrics.registerFont(TTFont(n,D+f'LiberationSerif-{f}.ttf'))
pdfmetrics.registerFont(TTFont('San',D+'LiberationSans-Regular.ttf'))
registerFontFamily('Ser',normal='Ser',bold='SerB',italic='SerI',boldItalic='SerBI')
S=lambda **k: ParagraphStyle('x',**({'fontName':'Ser','fontSize':12,'leading':17}|k))
TIT=S(fontName='SerB',fontSize=14,alignment=TA_CENTER,leading=18,spaceAfter=2)
SUB=S(alignment=TA_CENTER,leading=15)
BODY=S(alignment=TA_JUSTIFY,firstLineIndent=28,spaceAfter=6)
LEFT=S()
INST='Liceul Teoretic „European”'

def caracteristica(nume,m):  # m=True masculin
    st='Studentul' if m else 'Studenta'; a=lambda x,y: x if m else y
    p=[Paragraph(INST.upper().replace('„EUROPEAN”','„EUROPEAN”'),S(fontName='SerB',alignment=TA_CENTER)),
       Paragraph('str. Iablocikin 2, mun. Chișinău',SUB),Spacer(1,22),
       Paragraph('CARACTERISTICA',TIT),
       Paragraph(f'{a("studentului stagiar","studentei stagiare")} <b>{nume}</b>',SUB),
       Paragraph('Universitatea Pedagogică de Stat „Ion Creangă”, Facultatea Fizică, Matematică și Tehnologii Informaționale, specialitatea Fizică și Matematică, anul de studii 2026–2027',SUB),
       Spacer(1,16)]
    if m: txt=[
      f'{st} <b>{nume}</b> a efectuat stagiul de practică de inițiere în {INST} din mun. Chișinău în perioada 30.11.2026 – 05.12.2026, sub îndrumarea profesorului-mentor de fizică Postolachi V.',
      'Pe parcursul practicii a dat dovadă de disciplină, punctualitate și responsabilitate. A respectat regulamentul intern al liceului și normele de securitate și sănătate în muncă, a participat la toate activitățile planificate.',
      'A asistat la lecțiile de fizică în clasele a X-a (profil real și umanist), a XI-a și a XII-a, pe care le-a analizat corect în fișele de asistență. A studiat curriculumul, documentele școlare, proiectarea didactică de lungă durată și un proiect de scurtă durată, a elaborat caracteristica psihopedagogică a unui elev. A manifestat un interes deosebit pentru experimentul demonstrativ și pentru utilizarea simulărilor și a tehnologiilor digitale la lecții.',
      'În relațiile cu elevii, cu profesorul-mentor și cu ceilalți membri ai colectivului a fost politicos, comunicativ și deschis la recomandări. Recomandăm continuarea formării competențelor de proiectare și de conducere a lecției în cadrul practicii pedagogice următoare.']
    else: txt=[
      f'{st} <b>{nume}</b> a efectuat stagiul de practică de inițiere în {INST} din mun. Chișinău în perioada 30.11.2026 – 05.12.2026, sub îndrumarea profesorului-mentor de fizică Postolachi V.',
      'Pe parcursul practicii a fost conștiincioasă, punctuală și bine organizată. A respectat regulamentul intern al liceului și normele de securitate și sănătate în muncă și a îndeplinit în termen toate sarcinile din planul de practică.',
      'A asistat la lecțiile de fizică în clasele de liceu, a completat cu atenție fișele de asistență, evidențiind structura lecției, metodele și mijloacele didactice utilizate. A studiat curriculumul la disciplina Fizică. Astronomie, documentele școlare și proiectarea didactică, a observat elevii la lecții și în pauze și a elaborat caracteristica psihopedagogică a unui elev. Analizele realizate sunt argumentate și demonstrează spirit de observație.',
      'A stabilit relații bune cu elevii și cu cadrele didactice, a fost politicoasă, receptivă la sfaturi și interesată de profesia de profesor. Recomandăm dezvoltarea în continuare a competențelor de comunicare și de conducere a clasei în cadrul practicii pedagogice următoare.']
    p+=[Paragraph(t,BODY) for t in txt]
    p+=[Spacer(1,14),Paragraph('<b>Nota propusă pentru activitatea din perioada practicii:</b> ________________',LEFT),Spacer(1,30)]
    sig=[['Directorul instituției:','____________________','____________________'],
         ['Directorul adjunct pentru instruire:','____________________','____________________'],
         ['Profesorul-mentor:','Postolachi V.','____________________']]
    t=Table([[Paragraph(f'<b>{a_}</b>',LEFT),Paragraph(b,LEFT),Paragraph(c,LEFT)] for a_,b,c in sig],colWidths=[200,140,140])
    t.setStyle(TableStyle([('BOTTOMPADDING',(0,0),(-1,-1),16),('LEFTPADDING',(0,0),(-1,-1),0)]))
    p+=[t,Spacer(1,10),Paragraph('(nume, prenume)                                    (semnătura)'.replace(' ','&nbsp;'),S(fontSize=9,leftIndent=230,leading=11)),Spacer(1,26),
        Table([[Paragraph('<b>L.Ș.</b>',LEFT),Paragraph('„05” decembrie 2026',S(alignment=TA_RIGHT))]],colWidths=[240,240]),PageBreak()]
    return p

class Ram(Table): pass
def foto_page(first,caps):
    p=[]
    if first: p+=[Paragraph('FOTOGRAFII DIN PERIOADA PRACTICII',TIT),Paragraph('<i>(la lecțiile de fizică, în fața instituției etc.)</i>',S(alignment=TA_CENTER,fontSize=11)),Spacer(1,14)]
    else: p+=[Spacer(1,8)]
    h=300 if first else 320
    for cap in caps:
        t=Table([[Paragraph('locul pentru fotografie',S(alignment=TA_CENTER,textColor=colors.grey,fontSize=11))]],colWidths=[440],rowHeights=[h])
        t.setStyle(TableStyle([('BOX',(0,0),(-1,-1),0.8,colors.grey),('VALIGN',(0,0),(-1,-1),'MIDDLE')]))
        p+=[t,Paragraph(cap,S(alignment=TA_CENTER,fontSize=11)),Spacer(1,10)]
    return p

story=caracteristica('Proca Vitalie',True)+caracteristica('Rudacov Nadejda',False)
story+=foto_page(True,[f'{INST}, str. Iablocikin 2, mun. Chișinău','Clădirea liceului'])+[PageBreak()]
story+=foto_page(False,['La lecția de fizică','În sala de clasă'])
doc=SimpleDocTemplate(sys.argv[1],pagesize=A4,leftMargin=57,rightMargin=57,topMargin=50,bottomMargin=50,title='Anexe la portofoliu – caracteristici și fotografii')
doc.build(story)
