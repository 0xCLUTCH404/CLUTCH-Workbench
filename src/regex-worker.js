self.onmessage = ({ data }) => {
  try {
    const { pattern, flags, text } = data;
    if(pattern.length>1000||text.length>100000)throw new Error('Pattern/text too long.');
    const expression=new RegExp(pattern,flags);
    const matches=[];let match;
    while((match=expression.exec(text))!==null){matches.push({match:match[0],index:match.index,groups:match.slice(1)});if(matches.length>=1000)break;if(!match[0].length)expression.lastIndex++;}
    self.postMessage({result:JSON.stringify({matches_found:matches.length,limit_reached:matches.length===1000,matches},null,2)});
  } catch(err) {self.postMessage({error:err.message});}
};
