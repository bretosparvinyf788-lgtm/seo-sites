"""Create concise English display names from source descriptions; keep originals in sync state."""
import re,json
from pathlib import Path
ROOT=Path(__file__).parent

def english_name(p):
 s=p.get('sourceName',p['name']);c=p['cat']
 if not re.search('[\u4e00-\u9fff]',s):
  s=re.sub(r'https?://\S+|(?:\+?\d{1,3}[ -]?)?\d{8,13}', '', s)
  return s.strip(' -') or 'Product Reference '+p['aid']
 models=[(r'(?<![A-Za-z])P[- ]?6000',lambda m:'P-6000'),(r'SHOX',lambda m:'Shox'),(r'(?<![A-Za-z])J\s*([1-9]\d?)(?!\d)',lambda m:'J'+m[1]+'-Style'),(r'MAX\s*(90|95|97|98)',lambda m:'Max '+m[1]),(r'(?:Mind\s*00[12]|Sk8|K14|UB5(?:/10.0)?)',lambda m:m[0]),(r'K\*?obe\s*([1-9]\d?)',lambda m:'Kobe '+m[1]+'-Style'),(r'(?:Air\s*Jordan|AJ|Jordan)\s*([1-9]\d?)',lambda m:'Air Jordan '+m[1]),(r'(?:Air\s*Force\s*1|AF1)',lambda m:'Air Force 1'),(r'(?:GEL[- ]?(?:NYC|KAYANO\s*\d+|1130))',lambda m:m[0].upper()),(r'(?:Air\s*Max\s*(?:90|95|97|98|1|Plus|270|TN))',lambda m:m[0]),(r'(?:Dunk\s*(?:Low|High|SB)?)',lambda m:m[0]),(r'(?:Yeezy\s*(?:350|450|500|700|750|Slide|Foam\s*Runner)?)',lambda m:m[0]),(r'(?<!\d)(?:1906R|2002R|990v\d|9060|530|574)(?!\d)',lambda m:'New Balance '+m[0]),(r'(?<!\w)(?:B22|B30|B33)(?!\w)',lambda m:'Dior '+m[0]),(r'(?:GT[- ]?2160)',lambda m:m[0].upper()),(r'(?:GEL[- ]?KAHANA\s*\d*)',lambda m:m[0].upper()),(r'(?:Samba|Gazelle|Campus|Superstar|Spezial|Ultraboost)',lambda m:m[0].title()),(r'(?:Trainer\s*Maxi|Skate\s*Sneaker|Trainer)',lambda m:m[0].title())]
 brands=[(r'Essentials|FEAR OF GOD|\bFOG\b','ESSENTIALS'),(r'Sp5der|蜘蛛','Sp5der'),(r'Chrome\s*Heart|克罗[伈心]|克罗','Chrome Hearts'),(r'Ralph\s*Lauren|拉夫|劳伦|小马标','Polo Pony'),(r'Carhartt','Carhartt'),(r'BAPE|\bApe\b','BAPE'),(r'corte?i?z|cortiez|cortiez|恶魔岛','Corteiz'),(r'Gallery\s*Dept','GALLERY DEPT'),(r'AMI\b|艾米','AMI'),(r'Hellstar|地狱之星','Hellstar'),(r'Scuffers','Scuffers'),(r'Supreme','Supreme'),(r'Stussy|斯图西','Stussy'),(r'Amiri','Amiri'),(r'CPFM','CPFM'),(r'Goyard','Goyard'),(r'Longchamp|龙骧','Longchamp'),(r'Coach|寇驰','Coach'),(r'Miu','Miu Miu'),(r'Nike|耐克|N克','Swoosh'),(r'Adidas|阿迪','Adidas'),(r'Asics|亚瑟士','ASICS'),(r'New\s*Balance|新百伦','New Balance'),(r'Hoka|霍卡','HOKA'),(r'UGG','UGG'),(r'Timberland|添柏岚','Timberland'),(r'Birkenstock|勃肯','Birkenstock'),(r'Crocs|卡骆驰','Crocs'),(r'Converse|匡.?威','Converse'),(r'Vans|万斯','Vans'),(r'Salomon|萨洛蒙','Salomon'),(r'Louis\s*Vuitton|\bLV\b|路易','LV'),(r'Dior|迪奥','Dior'),(r'Balenciaga|巴黎世家','Balenciaga'),(r'Gucci|古驰','Gucci'),(r'Prada|普拉达','Prada'),(r'Loewe|罗意威','Loewe'),(r'Arc.?teryx|始祖鸟','Arc’teryx'),(r'The\s*North\s*Face|北面','The North Face'),(r'Lacoste|鳄鱼','Lacoste'),(r'Casio|卡西欧','Casio')]
 brand=next((name for pat,name in brands if re.search(pat,s,re.I)), '')
 model=''
 if c==0:
  for pat,fn in models:
   m=re.search(pat,s,re.I)
   if m:model=fn(m);break
  if model and brand and not model.lower().startswith(brand.lower()) and not model.startswith(('Air Jordan','New Balance','Dior')):model=brand+' '+model
  elif not model:model=brand
  nouns=[('拖鞋|Slipper|Slide','Slides'),('凉鞋|Sandal','Sandals'),('靴|Boot','Boots'),('足球|Football|Soccer','Football Boots'),('篮球|Basketball','Basketball Sneakers'),('跑步|Running','Running Sneakers'),('鞋|Sneaker|板鞋|1970','Sneakers')]
 elif c==1:nouns=[('背心|Tank','Tank Top'),('polo|翻领','Polo Shirt'),('长袖(?!.*短袖)','Long-Sleeve T-Shirt'),('短袖|T恤|tee','T-Shirt')]
 elif c==2:nouns=[('T恤短裤|短袖.*短裤|短裤.*短袖','T-Shirt and Shorts Set'),('卫衣.*卫裤|卫衣裤|卫衣.*裤子|F[IL]EECE.*套装|套装.*F[IL]EECE','Sweatshirt and Jogger Set'),('三件套','Three-Piece Clothing Set'),('套装','Matching Set'),('冲锋衣','Outdoor Jacket'),('羽绒','Puffer Jacket'),('棉服','Padded Jacket'),('夹克|Jacket','Jacket'),('衬衫|Shirt','Shirt'),('毛衣|毛线|针织','Knit Top'),('卫衣','Sweatshirt'),('长袖.*T恤','Long-Sleeve T-Shirt'),('短袖|T恤','T-Shirt')]
 elif c==3:nouns=[('牛仔.*套装|牛仔夹克.*裤','Denim Jacket and Jeans Set'),('套装|卫衣卫裤|卫衣裤子','Hoodie and Jogger Set'),('羽绒','Puffer Jacket'),('夹克|外套(?!.*卫衣)','Jacket'),('拉链|开衫','Zip Hoodie'),('半拉链','Half-Zip Hoodie'),('卫衣|帽衫|hood','Hoodie')]
 elif c==4:nouns=[('内裤|underwear|Boxer','Boxer Briefs'),('牛仔.*短裤|牛仔.*五分','Denim Shorts'),('牛仔|jeans','Jeans'),('短裤|五分|中裤|short','Shorts'),('卫裤|sweat','Joggers'),('工装','Cargo Pants'),('裤|pant','Trousers')]
 elif c==5:nouns=[('皮带|腰带|belt','Belt')]
 elif c==6:nouns=[('卡包|Cardholder','Cardholder'),('钱包|Wallet','Wallet'),('化妆|洗漱','Cosmetic Pouch'),('腰包','Waist Bag'),('双肩|背包|书包|Backpack','Backpack'),('旅行|Travel','Travel Bag'),('手提|Tote','Tote Bag'),('邮差|Messenger','Messenger Bag'),('斜挎|Crossbody','Crossbody Bag'),('单肩|Shoulder','Shoulder Bag'),('包','Bag')]
 elif c==7:nouns=[('香水|Perfume|Fragrance','Fragrance')]
 elif c==8:nouns=[('手表|腕表|石英|Watch|W.?atche|Time-','Wristwatch'),('挂钟|时钟','Wall Clock'),('眼镜|Glasses','Smart Glasses'),('充电宝','Power Bank'),('手机壳','Phone Case'),('耳机|Earphone|Earbud','Earbuds'),('落地灯','Floor Lamp'),('灯','Night Light')]
 else:nouns=[('袜|sock','Socks'),('棒球帽|鸭舌帽|Trucker','Baseball Cap'),('毛线帽|冷帽|针织帽|Beanie','Knit Beanie'),('帽','Hat'),('墨镜|太阳镜|Sunglass','Sunglasses'),('眼镜|Glasses','Eyewear'),('手链|手镯|Bracelet','Bracelet'),('项链|吊坠|Necklace','Necklace'),('耳环|耳钉','Earrings'),('戒指|Ring','Ring'),('手表|腕表|石英|Watch|W.?atche|Time-','Wristwatch'),('手套|Glove','Gloves'),('围巾|Scarf','Scarf'),('篮球|Basketball','Basketball'),('足球|Football','Football'),('皮带|腰带','Belt'),('胸针|Brooch','Brooch'),('钥匙扣|Keychain','Keychain'),('毛绒|玩偶|公仔','Plush Toy'),('卡牌|纸牌|扑克','Card Collection'),('鼠标垫','Mouse Pad'),('门垫|地垫|地毯','Floor Mat'),('相册|贴纸集','Sticker Album'),('抱枕','Cushion'),('表带|腕带','Watch Strap'),('宠物碗','Pet Bowl'),('鞋撑','Shoe Tree'),('网球','Tennis Ball'),('滑板','Skateboard Deck'),('棒球棒','Decorative Baseball Bat'),('指甲钳|manicure','Manicure Set'),('积木|模型|Figure','Collectible Model')]
 noun=next((name for pat,name in nouns if re.search(pat,s,re.I)),['Footwear','T-Shirt','Clothing','Hoodie','Trousers','Belt','Bag','Fragrance','Electronic Accessory','Accessory'][c])
 attributes=[]
 for pat,name in [('刺绣','Embroidered'),('格纹|格子|棋盘','Check Pattern'),('迷彩','Camouflage'),('水洗|洗水','Washed'),('破坏|磨破|做旧','Distressed'),('印花|图案','Graphic'),('针织|毛线','Knit'),('速干','Quick-Dry'),('网纱|网眼|网布','Mesh'),('牛仔','Denim'),('皮革|真皮','Leather'),('反光','Reflective'),('条纹','Striped'),('字母','Lettering'),('纯色','Plain'),('烫钻|水钻','Rhinestone'),('发泡','Puff Print'),('加绒','Fleece'),('拼色','Colour-Block'),('工装','Cargo')]:
  if re.search(pat,s) and name.lower() not in noun.lower():attributes.append(name)
 prefix=model if c==0 else brand
 batch=re.search(r'(?<![A-Za-z])([A-Za-z][A-Za-z0-9/.]{0,9})\s*(?:版本|版)',s) if c==0 else None
 name=' '.join([x for x in [(batch[1]+' Batch') if batch else '',prefix,*attributes[:2],noun] if x])
 if re.search(r'合集|集合|系列|多款|\d+\s*styles?',s,re.I):name+=' Collection'
 if re.search('盲盒',s):name+=' Blind Box'
 return name.strip()

def main():
 p=ROOT/'dist/catalog.json';data=json.loads(p.read_text());overrides=json.loads((ROOT/'name-overrides.json').read_text())
 for x in data:
  if re.search('[\u4e00-\u9fff]',x['name']):x['sourceName']=x['name']
  x['name']=overrides.get(x['id'],english_name(x))
 p.write_text(json.dumps(data,ensure_ascii=False))
 print('English display names normalized:',len(data),'Chinese display names:',sum(bool(re.search('[\u4e00-\u9fff]',x['name'])) for x in data))
if __name__=='__main__':main()
