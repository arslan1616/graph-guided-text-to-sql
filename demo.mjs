import { createAssistant } from './assistant.mjs';

const assistant = createAssistant();
try {
  const question = process.argv.slice(2).join(' ') || 'Kategori bazında kaç sipariş var?';
  const result = assistant.ask(question);
  console.log(question);
  if (result.status === 'clarify') {
    console.log('Unsupported question. Try: Şehir bazında ciro ne kadar?');
  } else {
    console.log(result.path.join(' → '));
    console.log(result.sql);
    console.table(result.rows);
  }
} finally {
  assistant.close();
}
