const fs = require('fs');
const path = require('path');

// Mapeamento exato: [valor do data-filter no HTML] : [nome da pasta dentro de img/]
const categorias = {
    cozinhas: 'cozinha',
    banheiro: 'banheiro',
    guardaroupa: 'guardaroupa',
    lojas: 'loja',
    infantil: 'infantil',
    salas: 'sala',
    quartos: 'quarto',
    escritorios: 'escritorio',
    diversos: 'diversos'
};

const arquivoSaida = path.join(__dirname, 'portfolio.json');
const extensoesImagem = ['.jpg', '.jpeg', '.png', '.webp', '.avif'];
const extensoesVideo = ['.mp4', '.webm', '.mov'];

const resultado = {};

for (const [filtroHtml, nomePasta] of Object.entries(categorias)) {
    const caminhoPasta = path.join(__dirname, 'img', nomePasta);
    
    if (!fs.existsSync(caminhoPasta)) {
        console.warn(`Aviso: Pasta não encontrada -> img/${nomePasta}`);
        resultado[filtroHtml] = [];
        continue;
    }

    const arquivos = fs.readdirSync(caminhoPasta);

    resultado[filtroHtml] = arquivos
        .map(arquivo => {
            const caminhoCompleto = path.join(caminhoPasta, arquivo);
            const stat = fs.statSync(caminhoCompleto);
            const ext = path.extname(arquivo).toLowerCase();

            if (!stat.isFile()) return null;

            let tipo = null;
            if (extensoesImagem.includes(ext)) tipo = 'imagem';
            if (extensoesVideo.includes(ext)) tipo = 'video';
            if (!tipo) return null;

            return {
                url: `img/${nomePasta}/${arquivo}`,
                tipo: tipo,
                data: stat.mtimeMs
            };
        })
        .filter(Boolean)
        .sort((a, b) => b.data - a.data); // Ordena do mais recente para o mais antigo

    console.log(`[${filtroHtml}] -> ${resultado[filtroHtml].length} arquivos indexados em img/${nomePasta}`);
}

fs.writeFileSync(arquivoSaida, JSON.stringify(resultado, null, 2));
console.log('Arquivo portfolio.json gerado com sucesso!');