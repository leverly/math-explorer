import pypdf, pathlib,subprocess
p=next(pathlib.Path('../交付').glob('*.pdf'))
doc=pypdf.PdfReader(p)
for page in doc.pages:
 text=page.extract_text()
 print(len(text),text[:65],text[-72:])
subprocess.run(['pdftoppm','-scale-to','880','-png',str(p),'tmp/pdfs/proof'],check=True)
