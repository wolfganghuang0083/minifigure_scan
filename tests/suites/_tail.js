
  ok('no page errors', errors.length === 0, errors.join(' | '));
  ok('no request to a host the tests do not fake', stray.length === 0, Array.from(new Set(stray.map(u => u.split('/').slice(0, 3).join('/')))).join(' | '));
  console.log(results.join('\n'));
  console.log(results.filter(r => r.startsWith('PASS')).length + ' passed, ' + results.filter(r => r.startsWith('FAIL')).length + ' failed');
  await browser.close();
})().catch(e => { console.log(results.join('\n')); console.error('CRASH', e); process.exit(1); });
