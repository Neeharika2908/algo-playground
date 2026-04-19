fetch('https://emkc.org/api/v2/piston/runtimes').then(res => res.json()).then(r => console.log(r.filter(x => x.language === 'c++' || x.language === 'cpp')));
