// Configurações reais da loja — preserve o número de WhatsApp e o texto padrão
const CONFIG = {
    whatsapp: "41988367660",
    whatsappDisplay: "(41) 98836-7660",
    textoPadrao: "Olá, tudo bem? Tenho interesse no ",
    siteUrl: "https://lucasrodr07.github.io/Teste-Ju-Dahmer/"
};

const CATEGORIAS = [
    { id: "todos", label: "Toda a coleção" },
    { id: "pingentes", label: "Com pingente" },
    { id: "nos-tramas", label: "Nós & tramas" },
    { id: "longos", label: "Longos & gravatinha" }
];

// Jp, é aqui que você vai mexer no nome do produto, no preço e na imagem se precisar trocar.
const produtos = [
    { id: 1, nome: "Colar Flor de Pérola", preco: "R$ 87,00", precoNumero: 87, categoria: "pingentes", imagem: "imagem 1.jfif", thumb480: "assets/img/p1-480.webp", thumb900: "assets/img/p1-900.webp" },
    { id: 2, nome: "Colar Nó Náutico", preco: "R$ 42,00", precoNumero: 42, categoria: "longos", imagem: "imagem 2.jfif", thumb480: "assets/img/p2-480.webp", thumb900: "assets/img/p2-900.webp" },
    { id: 3, nome: "Colar Onda Celeste", preco: "R$ 28,00", precoNumero: 28, categoria: "longos", imagem: "imagem 3.jfif", thumb480: "assets/img/p3-480.webp", thumb900: "assets/img/p3-900.webp" },
    { id: 4, nome: "Colar Coral Radiante", preco: "R$ 28,00", precoNumero: 28, categoria: "longos", imagem: "imagem 4.jfif", thumb480: "assets/img/p4-480.webp", thumb900: "assets/img/p4-900.webp" },
    { id: 5, nome: "Colar Coração de Opala", preco: "R$ 42,00", precoNumero: 42, categoria: "pingentes", imagem: "imagem 5.jfif", thumb480: "assets/img/p5-480.webp", thumb900: "assets/img/p5-900.webp" },
    { id: 6, nome: "Colar Medalha de Outono", preco: "R$ 87,00", precoNumero: 87, categoria: "pingentes", imagem: "imagem 6.jfif", thumb480: "assets/img/p6-480.webp", thumb900: "assets/img/p6-900.webp" },
    { id: 7, nome: "Colar Enlace Natureza", preco: "R$ 68,00", precoNumero: 68, categoria: "nos-tramas", imagem: "imagem 7.jfif", thumb480: "assets/img/p7-480.webp", thumb900: "assets/img/p7-900.webp" },
    { id: 8, nome: "Colar Nó Sálvia", preco: "R$ 68,00", precoNumero: 68, categoria: "nos-tramas", imagem: "imagem 8.jfif", thumb480: "assets/img/p8-480.webp", thumb900: "assets/img/p8-900.webp" },
    { id: 9, nome: "Colar Trama Avelã", preco: "R$ 35,00", precoNumero: 35, categoria: "nos-tramas", imagem: "imagem 9.jfif", thumb480: "assets/img/p9-480.webp", thumb900: "assets/img/p9-900.webp" },
    { id: 10, nome: "Colar Nós Terracota", preco: "R$ 45,00", precoNumero: 45, categoria: "nos-tramas", imagem: "imagem 10.jfif", thumb480: "assets/img/p10-480.webp", thumb900: "assets/img/p10-900.webp" },
    { id: 11, nome: "Colar Coração Bordô", preco: "R$ 75,00", precoNumero: 75, categoria: "pingentes", imagem: "imagem 11.jfif", thumb480: "assets/img/p11-480.webp", thumb900: "assets/img/p11-900.webp" },
    { id: 12, nome: "Colar Olho Grego Marinho", preco: "R$ 55,00", precoNumero: 55, categoria: "pingentes", imagem: "imagem 12.jfif", thumb480: "assets/img/p12-480.webp", thumb900: "assets/img/p12-900.webp" },
    { id: 13, nome: "Colar Duplo Desejo", preco: "R$ 70,00", precoNumero: 70, categoria: "pingentes", imagem: "imagem 13.jfif", thumb480: "assets/img/p13-480.webp", thumb900: "assets/img/p13-900.webp" },
    { id: 14, nome: "Colar Gravatinha Ébano", preco: "R$ 35,00", precoNumero: 35, categoria: "longos", imagem: "imagem 14.jfif", thumb480: "assets/img/p14-480.webp", thumb900: "assets/img/p14-900.webp" },
    { id: 15, nome: "Colar Gravatinha Magenta", preco: "R$ 42,00", precoNumero: 42, categoria: "longos", imagem: "imagem 15.jfif", thumb480: "assets/img/p15-480.webp", thumb900: "assets/img/p15-900.webp" },
    { id: 16, nome: "Colar Nó Rubi", preco: "R$ 42,00", precoNumero: 42, categoria: "longos", imagem: "imagem 16.jfif", thumb480: "assets/img/p16-480.webp", thumb900: "assets/img/p16-900.webp" },
    { id: 17, nome: "Colar Trama Noturna", preco: "R$ 55,00", precoNumero: 55, categoria: "nos-tramas", imagem: "imagem 17.jfif", thumb480: "assets/img/p17-480.webp", thumb900: "assets/img/p17-900.webp" },
    { id: 18, nome: "Colar Trama Solar", preco: "R$ 45,00", precoNumero: 45, categoria: "nos-tramas", imagem: "imagem 18.jfif", thumb480: "assets/img/p18-480.webp", thumb900: "assets/img/p18-900.webp" },
    { id: 19, nome: "Colar Gota de Resina", preco: "R$ 58,00", precoNumero: 58, categoria: "pingentes", imagem: "imagem 19.jfif", thumb480: "assets/img/p19-480.webp", thumb900: "assets/img/p19-900.webp" },
    { id: 20, nome: "Colar Espiral Neve", preco: "R$ 42,00", precoNumero: 42, categoria: "nos-tramas", imagem: "imagem 20.jfif", thumb480: "assets/img/p20-480.webp", thumb900: "assets/img/p20-900.webp" },
    { id: 21, nome: "Colar Trama Zigue-Zague", preco: "R$ 28,00", precoNumero: 28, categoria: "longos", imagem: "imagem 21.jfif", thumb480: "assets/img/p21-480.webp", thumb900: "assets/img/p21-900.webp" },
    { id: 22, nome: "Colar Medalha Primavera", preco: "R$ 87,00", precoNumero: 87, categoria: "pingentes", imagem: "imagem 22.jfif", thumb480: "assets/img/p22-480.webp", thumb900: "assets/img/p22-900.webp" },
    { id: 23, nome: "Colar Âmbar Clássico", preco: "R$ 55,00", precoNumero: 55, categoria: "pingentes", imagem: "imagem 23.jfif", thumb480: "assets/img/p23-480.webp", thumb900: "assets/img/p23-900.webp" },
    { id: 24, nome: "Colar Gravatinha Terracota", preco: "R$ 35,00", precoNumero: 35, categoria: "longos", imagem: "imagem 24.jfif", thumb480: "assets/img/p24-480.webp", thumb900: "assets/img/p24-900.webp" },
    { id: 25, nome: "Colar Nós Entrelaçados Rubi", preco: "R$ 67,00", precoNumero: 67, categoria: "nos-tramas", imagem: "imagem 25.jfif", thumb480: "assets/img/p25-480.webp", thumb900: "assets/img/p25-900.webp" },
    { id: 26, nome: "Colar Espiral Magenta", preco: "R$ 42,00", precoNumero: 42, categoria: "nos-tramas", imagem: "imagem 26.jfif", thumb480: "assets/img/p26-480.webp", thumb900: "assets/img/p26-900.webp" }
];
