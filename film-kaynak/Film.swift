import CoreGraphics
import ImageIO
import CoreText
import Foundation

// Coordinates use a 1920 × 1080 artboard, origin at top left.
// Raw BGRA pixels are piped directly to ffmpeg, no per-frame files.
let W = 1920, H = 1080, fps = 30, duration = 20
let cs = CGColorSpace(name: CGColorSpace.sRGB)!
let bgra = CGImageAlphaInfo.premultipliedFirst.rawValue | CGBitmapInfo.byteOrder32Little.rawValue
let g = CGContext(data:nil,width:W,height:H,bitsPerComponent:8,bytesPerRow:W*4,space:cs,bitmapInfo:bgra)!
g.translateBy(x:0,y:CGFloat(H))
g.scaleBy(x:1,y:-1)
g.interpolationQuality = .high
func color(_ rgb:Int,_ alpha:Double=1) -> CGColor {
    CGColor(srgbRed:Double(rgb>>16)/255,green:Double((rgb>>8)&255)/255,
            blue:Double(rgb&255)/255,alpha:alpha)
}
func keep(_ draw:()->Void) { g.saveGState();draw();g.restoreGState() }
func at(_ x:Double,_ y:Double,_ rotation:Double=0,_ scale:Double=1,_ draw:()->Void) {
    keep { g.translateBy(x:x,y:y);g.rotate(by:rotation * .pi/180);g.scaleBy(x:scale,y:scale);draw() }
}
func rect(_ x:Double,_ y:Double,_ w:Double,_ h:Double,_ col:Int,_ r:Double=0,_ alpha:Double=1) {
    g.setFillColor(color(col,alpha))
    let box = CGRect(x:x,y:y,width:w,height:h)
    if r == 0 { g.fill(box) }
    else {g.addPath(CGPath(roundedRect:box,cornerWidth:r,cornerHeight:r,transform:nil));g.fillPath()}
}
func line(_ x:Double,_ y:Double,_ xx:Double,_ yy:Double,_ col:Int,_ thickness:Double=3,_ alpha:Double=1){
    g.setStrokeColor(color(col,alpha));g.setLineWidth(thickness)
    g.move(to:CGPoint(x:x,y:y));g.addLine(to:CGPoint(x:xx,y:yy));g.strokePath()
}
func disk(_ x:Double,_ y:Double,_ radius:Double,_ col:Int,_ opacity:Double=1) {
    g.setFillColor(color(col,opacity));g.fillEllipse(in:CGRect(x:x-radius,y:y-radius,width:radius*2,height:radius*2))
}
func ring(_ x:Double,_ y:Double,_ radius:Double,_ col:Int,_ width:Double=3,_ opacity:Double=1) {
    g.setStrokeColor(color(col,opacity));g.setLineWidth(width);g.strokeEllipse(in:CGRect(x:x-radius,y:y-radius,width:radius*2,height:radius*2))
}
func type(_ word:String,_ x:Double,_ y:Double,_ size:Double,_ col:Int=ink,
          _ font:String=bold,_ spacing:Double=0,_ align:Double=0,_ width:Double=1910) {
    let face=CTFontCreateWithName(font as CFString,size,nil)
    let a=[kCTFontAttributeName:face,kCTKernAttributeName:spacing,kCTForegroundColorAttributeName:color(col)] as CFDictionary
    let l=CTLineCreateWithAttributedString(CFAttributedStringCreate(nil,word as CFString,a))
    let w=CTLineGetTypographicBounds(l,nil,nil,nil), ratio=min(1,width/max(1,w))
    keep {g.translateBy(x:x-w*align*ratio,y:y);g.scaleBy(x:ratio,y:-1);g.textMatrix = .identity;g.textPosition = .zero;CTLineDraw(l,g)}
}
func smooth(_ x:Double)->Double{x*x*(3-2*x)}
func phase(_ t:Double,_ from:Double,_ d:Double)->Double{min(1,max(0,(t-from)/d))}
func out(_ x:Double)->Double{1-pow(1-x,4)}
func mix(_ start:Double,_ end:Double,_ u:Double)->Double{start+(end-start)*u}
func rise(_ t:Double,_ delay:Double,_ draw:()->Void){
    let progress = phase(t,delay,0.42)
    if progress > 0 {keep {g.setAlpha(min(1,progress*2));g.translateBy(x:0,y:62*(1-out(progress)));draw()}}
}
let ink=0x082f28, black=0x031D16, fern=0x073e32, cream=0xf8f6ec, lime=0xc4f672, coral=0xff795f, sage=0x92b7a3
let bold="HelveticaNeue-Bold", heavy="AvenirNext-Heavy", mono="Menlo-Bold", serif="Georgia-Italic"
typealias P=CGPoint
func point(_ x:Double,_ y:Double)->P { P(x:x,y:y) }
func path(_ p:[P], _ close:Bool=true) {
    g.beginPath()
    g.move(to:p.first!)
    for q in p.dropFirst(){g.addLine(to:q)}
    if close {g.closePath()}
}
func fill(_ p:[P],_ c:Int,_ a:Double=1){path(p);g.setFillColor(color(c,a));g.fillPath()}
func stroke(_ p:[P],_ c:Int,_ w:Double=3,_ a:Double=1){
    path(p,false);g.setStrokeColor(color(c,a));g.setLineWidth(w);g.strokePath()
}
func grad(_ p:P,_ q:P,_ c:[Int],_ a:Double=1){
    let m=CGGradient(colorsSpace:cs,colors:c.map{color($0,a)} as CFArray,locations:nil)!
    g.drawLinearGradient(m,start:p,end:q,options:[.drawsBeforeStartLocation,.drawsAfterEndLocation])
}
func plane(_ p:[P],_ c:[Int],_ vertical:Bool=false,_ a:Double=1){
    keep{
        path(p);g.clip()
        grad(p[0],vertical ? p[3] : p[1],c,a)
    }
}
func cut(_ x:Double,_ y:Double,_ w:Double,_ h:Double,_ r:Double){
    g.addPath(CGPath(roundedRect:CGRect(x:x,y:y,width:w,height:h),cornerWidth:r,cornerHeight:r,transform:nil));g.clip()
}
let body = "HelveticaNeue-Medium"
let costs = [780,90,36,354]
let labels = ["Ürün maliyeti","Kargo ve paket","Ödeme ücreti","Reklam payı"]
let focus = [0.0,1.66,2.91,4.16,5.41,6.65]
let rowY = [-86.0,30,110,190,270,425]
let money = ["1.200 TL","−780 TL","−90 TL","−36 TL","−354 TL","−60 TL"]
let plusCount=68
let minusCount=100-plusCount
let result=1200-costs.reduce(0,+)
precondition(result == -60 && minusCount==32)
func dashed(_ y:Double, _ w:Double=289) {
    keep {g.setLineDash(phase:0,lengths:[9,11]);line(-w,y,w,y,ink,2.6,0.48)}
}
func med(_ txt:String,_ x:Double,_ y:Double,_ c:Int,_ w:Double=670){
    type(txt,x,y,31,c,mono,1.6,0,w)
}
func bars(_ x:Double,_ y:Double,_ w:Double,_ h:Double,_ col:Int){
    var u=0.0,j=19
    while u<w-7 {
       j=(j*47+91)%311
       let l=Double([4,3,7,3,5,10,3][j%7])
       rect(x+u,y,min(w-u,l),h,col)
       u += l + Double([3,5,8,3,4][j%5])
    }
}
func shape(_ width:Double,_ height:Double,_ site:Double=0){
    let w=width*0.5,h=height*0.5
    g.beginPath();g.move(to:point(-w, -h+site))
    for i in 0..<30{
        let offset = width/30, x=Double(i)*offset
        g.addLine(to: point(-w+x+offset/2,-h+12+site))
        g.addLine(to: point(-w+x+offset,-h+site))
    }
    g.addLine(to:point(w,h+site))
    for i in 0..<30{
        let offset = width/30, x=Double(i)*offset
        g.addLine(to:point(w-x-offset/2,h-12+site))
        g.addLine(to:point(w-x-offset,h+site))
    }
    g.closePath()
}
func paper(_ light:Bool){
    keep {
        g.setShadow(offset:CGSize(width:14,height:-32),blur:42,color:color(black,0.34))
        shape(700,1000,3);g.setFillColor(color(0xcfcabb));g.fillPath()
    }
    keep {
        shape(700,1000);g.clip()
        grad(point(-350,-270),point(355,-240),light ? [0xd9d6c1,cream,0xfffdf4,cream,0xf3f2e7]:[0x809479,0xc8d2b9,0xb4bca3])
        for k in 0..<2 {
            let y = -210.0 + 410.0*Double(k)
            keep {
                g.clip(to:CGRect(x:-360,y:y-110,width:720,height:212))
                let a=CGGradient(colorsSpace:cs,colors:[color(ink,0),color(ink,0.028),color(ink,0.08),color(0xffffff,0.36),color(0xffffff,0)] as CFArray,locations:[0,0.58,0.63,0.64,1])!
                g.drawLinearGradient(a,start:point(0,y-86),end:point(-7,y+48),options:[])
            }
        }
    }
}
func badge(_ x:Double,_ y:Double,_ angle:Double,_ k:Double,_ fail:Bool) {
    guard k > 0 else{return}
    at(x,y,angle,k){
        var b=[P]()
        for j in 0..<64 {
            let u=Double(j) * .pi / 32, r=Double(j%2==0 ? 153 : 139)
            b.append(point(cos(u)*r,sin(u)*r))
        }
        keep {g.setShadow(offset:CGSize(width:3,height:-9),blur:10,color:color(black,0.22));fill(b,fail ? coral:lime)}
        ring(0,0,123,ink,2,0.78)
        keep {
            g.setLineCap(.round);g.setLineJoin(.round)
            if fail {
                line(-39,-28,39,-28,ink,14)
            } else {
                stroke([point(-39,-24),point(-11,4),point(40,-53)],ink,14)
            }
        }
        type(fail ? "EKSİDE" : "ÖDENDİ",0,65,39,ink,bold,0.2,0.5,191)
    }
}
func receipt(_ t:Double,_ pre:Bool=false){
    paper(true)
    at(-284,-388){type("Kalan",0,0,72,ink,bold,-2.9)}
    bars(34,-437,249,54,ink)
    dashed(-344)
    med("SİPARİŞ",-285,-269,ink)
    type("#1042",288,-269,44,ink,mono,0,1)
    med("KANAL",-285,-207,ink)
    type("Meta reklamı",288,-207,42,ink,bold,-1.4,1)
    dashed(-166)
    if pre {
        type("Satış",-285,-73,55,ink,bold,-2.2)
        type("1.200 TL",286,-73,65,ink,bold,-2.5,1)
        for i in 0..<4 {
            let y=Double(i)*77+7
            rect(-284,y,Double([218,297,143,253][i]),21,ink,5,0.16)
            rect(137,y,147,21,ink,5,0.16)
        }
        dashed(319)
        bars(-278,367,489,67,ink)
        return
    }
    let step = focus.lastIndex(where:{$0<=t}) ?? 0
    for i in 0..<6 {
        let y=rowY[i], delta=t-focus[i], isLast=i==5
        let active = step==i
        let makeVisible = phase(t,focus[i],0.24)
        if i>0 && delta<0 {continue}
        if active {
            let w = 625*out(phase(t,focus[i],0.27))
            rect(-313,y-(isLast ? 74:52),w,isLast ? 100:72,i==0 ? lime:coral,6,isLast ? 1:0.93)
        }
        keep {
            if i>0 {
                g.setAlpha(makeVisible)
                g.translateBy(x:0,y:22*(1-out(makeVisible)))
            }
            let txt=i==0 ? "Satış" : (isLast ? "Katkı" : labels[i-1])
            type(txt,-285,y,isLast ? 65:44,ink,body,-1.6,0,318)
            type(money[i],285,y,isLast ? 68:44,ink,mono,-1.6,1,isLast ? 334:244)
        }
    }
    dashed(-28);dashed(324)
}
func logo(_ x:Double,_ y:Double,_ c:Int,_ a:Int) {
    at(x,y) {
        rect(0,-21,15,45,a,1)
        fill([point(18,0),point(38,-21),point(58,-21),point(38,0),point(58,24),point(38,24)],a)
        type("Kalan",72,21,57,c,bold,-1.9)
    }
}
func backdrop(_ t:Double,_ light:Bool=false){
    if light {grad(point(318,71),point(1558,967),[0xfffcf1,0xedece1])}
    else {grad(point(318,71),point(1558,967),[0x0b4537,ink,0x041e19])}
    let c=light ? ink:lime
    keep {
        let shift=20*sin(1.5*t)
        for j in 0..<10 {
            ring(1505+shift,528,334+Double(j)*52,c,2,0.108)
        }
        for j in 0..<6 {
            let u=Double(j)
            line(102+u*17,979,110+u*17,962,c,4,0.62)
        }
    }
    logo(100,100,light ? ink:cream,light ? ink:lime)
    type("Kurgusal veriler",228,982,34,light ? fern:0xc7d9ca,body,-0.45)
}
func hero(_ t:Double){
    backdrop(t)
    let off=1-out(phase(t,-0.16,0.66)),p=smooth(phase(t,2.23,0.55))
    let bob=sin(1.74*t)
    at(0,0,-0.2,1) {
        at(-1240*p,0,0,1){
            rise(t,-0.22){type("100",78,506,352,lime,bold,-12,0,559)}
            rise(t,-0.09){
                type("sipariş",657,345,134,cream,bold,-5,0,422)
                type("geldi.",657,485,135,cream,bold,-5)
            }
            rise(t,0.16){type("Hangileri gerçekten",98,675,103,cream,bold,-3.6,0,936)}
            rise(t,0.31){type("kâr getirdi?",94,846,165,lime,serif,-5.5,0,937)}
        }
    }
    for j in 0..<2 {
        let f=Double(j)
        at(1431+f*32+570*off+796*p,522+56*f+6*bob,(j==0 ? 16 : -7)+bob*1.8,0.758) {
            paper(false);bars(-270,-390,540,90,ink)
        }
    }
    at(1438+108*off,523-1110*off+5*bob,7+bob*1.3-7*p,0.81+0.075*p) {
        receipt(0,true)
        let k=phase(t,0.54,0.35)
        badge(-144,174,-18, (out(k)+0.26*sin(k * .pi))*(1-p),false)
    }
}
func detail(_ t:Double){
    backdrop(t+2.65)
    let step=focus.lastIndex(where:{$0<=t}) ?? 0
    let dt=t-focus[step]
    let neg=step==5
    let col=step==0 ? lime : coral
    let title=["Satış tutarı", "Ürün maliyeti","Kargo ve paket","Ödeme ücreti","Reklam payı","Sipariş katkısı"][step]
    let rot=0.52*sin(t*1.23)*sin(t*0.75)
    at(1428+6*sin(1.33*t),539+7*cos(1.24*t),rot,0.89){
        receipt(t)
    }
    at(102,247,0,1){
        rect(0,-47,650,76,0x134f3e,38)
        disk(38,-10,11,neg ? coral:lime)
        med("#1042   /   META REKLAMI",74,3,cream,530)
    }
    let u=phase(dt,0,0.31)
    let h=out(u)
    keep{
        g.clip(to:CGRect(x:55,y:318,width:998,height:184))
        type(title,97,454+(1-h)*182,113,cream,serif,-4,0,914)
    }
    keep {
        g.clip(to:CGRect(x:45,y:494,width:1023,height:262))
        let press = neg ? (1+0.045*sin(.pi*h)) : 1
        at(83,709+(1-h)*242,0,press){
            type(money[step],0,0,242,col,bold,-7,0,941)
        }
    }
    line(105,791,1014,791,cream,2,0.23)
    line(105,791,105+909*(Double(step)+h)/6,791,col,7)
    let detail = step==0 ? "İndirim sonrası · KDV hariç" : (neg ? "Sabit giderler hariç." : "Satış tutarı  1.200 TL  ·  KDV hariç")
    type(detail,102,879,48,cream,body,-1.1)
    if !neg && step>0 {
        let u=phase(dt,0.12,0.42)
        keep{
            g.setAlpha(1-u)
            let xx=1035+43*out(u), yy=539+rowY[step]*0.89-11
            line(xx,yy-9,xx+10,yy,lime,6)
            line(xx+10,yy,xx,yy+9,lime,6)
        }
    }
    if neg{let v=phase(dt,0.22,0.36);badge(1685,144,-10,0.66*(out(v)+0.18*sin(v * .pi)),true)}
}
// A hundred stylized slips, sorted by sign. No individual shopper data.
func tile(_ x:Double,_ y:Double,_ k:Double,_ rot:Double,_ sign:Int){
    if k<0.005 {return}
    at(x,y,rot,k){
        let col = sign>0 ? lime:(sign<0 ? coral:0x337260)
        rect(-32,-34,64,68,col,7)
        if sign != 0 {
            rect(-15,-3,30,6,ink,3)
            if sign>0{rect(-3,-15,6,30,ink,3)}
        }
    }
}
func matrix(_ t:Double){
    backdrop(t+12)
    let stop=smooth(phase(t,4.15,0.51))
    let goesGreen=smooth(phase(t,0.15,1.25))
    let goesRed=smooth(phase(t,1.7,0.85))
    rise(t,-0.14){
        type("100 sipariş",97-998*stop,348,151,cream,bold,-5,0,818)
    }
    rise(t,0.24){
        at(99-1040*stop,620,0,1) {
            type("68",-9,0,234,lime,bold,-9)
            type("artıda",287,-15,115,lime,serif,-3)
        }
    }
    rise(t,1.70){
        at(99-1090*stop,858,0,1) {
            type("32",-9,0,234,coral,bold,-9)
            type("ekside",287,-15,115,coral,serif,-3)
        }
    }
    for i in 0..<100 {
        let r=Double(i/10),c=Double(i%10)
        let x=1013+c*84,y=138+r*89
        let v=out(phase(t,0.013*c+0.019*r-0.22,0.37))
        let move=phase(t,4.1+0.021*c,0.44)
        let flip=phase(i<68 ? 72.0*goesGreen : 36.0*goesRed,Double(i<68 ? i:i-68),5)
        let sign=flip>0.48 ? (i<68 ? 1:-1) : 0
        tile(x+1040*move*move,y+(1-v)*153,v*(1-sin(flip * .pi)*0.43),-14*sin(flip * .pi)+15*move,sign)
    }
}
func end(_ t:Double) {
    grad(point(0,0),point(1920,1080),[lime,0xc4f672,0xabe95d])
    for j in 0..<12 {
        let r=Double(j)
        ring(968+10*cos(2*t),543,682+56*r+18*sin(t+0.3*r),ink,3,0.12)
    }
    logo(100,100,ink,ink)
    rise(t,-0.12){type("Bir sipariş",960,451,187,ink,bold,-8,0.5)}
    rise(t,0.10){type("seç.",935,732,304,ink,serif,-12,0.5)}
    rise(t,0.25){
        bars(775,863,370,63,ink)
        type("MaydaLabs",960,994,50,ink,bold,-2,0.5)
    }
}
func wipe(_ t:Double,_ mid:Double,_ c:Int){
    let delta=t-mid
    if abs(delta)>0.22{return}
    let p=phase(t,mid-0.22,0.44)
    at(960,mix(2590,-1510,p),-6,1) {
        for i in -1...1 {
            at(Double(i)*698,0) {
                shape(700,1880);g.setFillColor(color(c));g.fillPath()
                bars(-262,-286,524,510,ink)
            }
        }
    }
}
func paint(_ t:Double){
    if t<2.6 {hero(t)}
    else if t<12.0 {detail(t-2.6)}
    else if t<16.8 {matrix(t-12.0)}
    else {end(t-16.8)}
    wipe(t,2.6,lime)
    wipe(t,12,cream)
    wipe(t,16.8,lime)
}
let bytes=Data(bytesNoCopy:g.data!,count:W*H*4,deallocator:.none)
func send(_ t:Double){ autoreleasepool {paint(t); FileHandle.standardOutput.write(bytes)} }
if CommandLine.arguments.count > 1 {
    for t in CommandLine.arguments.dropFirst(){send(Double(t)!)}
} else {for n in 0..<(fps*duration){send(Double(n)/Double(fps))}}
