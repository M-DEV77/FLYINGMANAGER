import sys

file_path = 'rg/historico.md'

with open(file_path, 'r', encoding='utf-8-sig') as f:
    text = f.read()

fixed_lines = []
for line in text.splitlines():
    try:
        # Check if the line has signs of mojibake
        if 'Ã' in line or 'ð' in line or 'â' in line:
            fixed_line = line.encode('cp1252').decode('utf-8')
            fixed_lines.append(fixed_line)
        else:
            fixed_lines.append(line)
    except Exception as e:
        # If encoding fails, fallback to simple replace
        replacements = {
            'Ã§Ã£': 'çã',
            'CriaÃ§Ã£o': 'Criação',
            'obrigatÃ³rias': 'obrigatórias',
            'VersÃ£o': 'Versão',
            'HistÃ³rico': 'Histórico',
            'ediÃ§Ã£o': 'edição',
            'exclusÃ£o': 'exclusão',
            'padrÃ£o': 'padrão',
            'importaÃ§Ã£o': 'importação',
            'Ã­cone': 'ícone',
            'exceÃ§Ã£o': 'exceção',
            'botÃµes': 'botões',
            'funÃ§Ã£o': 'função',
            'DanÃ§arino': 'Dançarino',
            'ProduÃ§Ã£o': 'Produção',
            'alteraÃ§Ã£o': 'alteração',
            'genÃ©ricos': 'genéricos',
            'telÃ£o': 'telão',
            'permissÃ£o': 'permissão',
            'nÃºmero': 'número',
            'cabeÃ§alho': 'cabeçalho',
            'AtualizaÃ§Ã£o': 'Atualização',
            'padronizaÃ§Ã£o': 'padronização',
            'usuÃ¡rios': 'usuários',
            'botÃ£o': 'botão',
            'Ã³': 'ó',
            'Ã£': 'ã',
            'Ã§': 'ç',
            'Ã¡': 'á',
            'Ã©': 'é',
            'Ã­': 'í',
            'Ãº': 'ú',
            'Ã¢': 'â',
            'Ãª': 'ê',
            'Ãµ': 'õ',
            'Ã': 'Á', # sometimes
            'ðŸ“…': '📅',
            'â†’': '→',
            'âš™ï¸': '⚙️'
        }
        for k, v in replacements.items():
            line = line.replace(k, v)
        fixed_lines.append(line)

new_text = '\n'.join(fixed_lines)

with open(file_path, 'w', encoding='utf-8') as f:
    f.write(new_text)

print('File fixed!')
