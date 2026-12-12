import json, itertools
R=json.load(open('rig2.json')); P=R['poses']; ids=itertools.count(R['next']); nid=lambda: f"0:{next(ids)}"
FY=R['F'][1]; POSES=list(P.keys())
O={'Okio':R['root']}
for p,m in P.items():
    O.update(m['objs']); O.update({p+k:v for k,v in m['bones'].items()})
def kp(prop, keys):
    out=f'<KeyedProperty property="{prop}">'
    for k in keys:
        f,v=k[0],k[1]; it=k[2] if len(k)>2 else 'cubic'
        out+=(f'<KeyFrameDouble value="{v:.5f}" frame="{f}" interpolationType="cubic"><CubicEaseInterpolator/></KeyFrameDouble>' if it=='cubic'
              else f'<KeyFrameDouble value="{v:.5f}" frame="{f}" interpolationType="{it}"/>')
    return out+'</KeyedProperty>'
anims=[]; AID={}
def anim(name,dur,keyed,loop=None):
    i=nid(); AID[name]=i; lv=f' loopValue="{loop}"' if loop else ''
    anims.append(f'<LinearAnimation{lv} duration="{dur}" name="{name}" id="{i}">'+''.join(f'<KeyedObject objectId="{O[o]}">'+''.join(kp(p,k) for p,k in props.items())+'</KeyedObject>' for o,props in keyed.items())+'</LinearAnimation>')
def rel(p,bone,offs): r=P[p]['rest'][bone]; return [(f,r+d) for f,d in offs]
# ---------- idle (every pose's bones; only the visible pose shows) ----------
idle={}
breath=[(0,1),(80,1.022),(160,1),(240,1.022),(320,1),(400,1.022),(480,1)]
for p in POSES:
    k=2.0 if p=='scared' else 1.0
    br=[(f*({'scared':0.5}.get(p,1)) if False else f, 1+(v-1)*k) for f,v in breath]
    idle[p+'Spine']={'scaleX':br,'scaleY':[(f,1-(v-1)*0.45) for f,v in br],'rotation':rel(p,'Spine',[(0,0),(120,0.012),(240,0),(360,-0.012),(480,0)])}
    look=[(0,0),(60,0.02),(150,0.02),(190,-0.07),(300,-0.07),(340,0.03),(420,0.03),(480,0)] if p!='scared' else [(0,0),(120,0.03),(240,-0.03),(360,0.03),(480,0)]
    idle[p+'Head']={'rotation':rel(p,'Head',look)}
    if P[p]['hasTail']:
        idle[p+'Tail1']={'rotation':rel(p,'Tail1',[(0,0),(60,-0.16),(120,0.04),(180,-0.16),(240,0.04),(300,-0.16),(360,0.04),(420,-0.16),(480,0)])}
        idle[p+'Tail2']={'rotation':rel(p,'Tail2',[(0,0),(20,0.06),(80,-0.24),(140,0.12),(200,-0.24),(260,0.12),(320,-0.24),(380,0.12),(440,-0.24),(480,0)])}
anim('idle',480,idle,'loop')
anim('blink',300,{p+'Blink':{'opacity':[(0,0,'hold'),(250,1,'hold'),(256,0,'hold'),(268,1,'hold'),(273,0,'hold')]} for p in POSES if p!='happy'},'loop')
# ---------- moods: show one pose, with its own little loop ----------
def mood(p,dur,motion):
    k={q:{'opacity':[(0,1 if q==p else 0,'hold')]} for q in POSES}
    base={'scaleX':[(0,1)],'scaleY':[(0,1)],'y':[(0,0)],'rotation':[(0,0)],'x':[(0,0)]}
    base.update(motion); k[p].update(base)
    anim('mood_'+p,dur,k,'loop')
# no hops, no squash: each mood is a calm loop of small sways
mood('bored',240,{})
mood('happy',240,{'rotation':[(0,0),(60,-0.025),(120,0),(180,0.025),(240,0)]})
mood('sad',300,{'rotation':[(0,0),(150,0.012),(300,0)]})
mood('sarcastic',240,{'rotation':[(0,0),(60,-0.02),(120,0),(180,0.015),(240,0)]})
mood('wow',240,{'rotation':[(0,0),(120,-0.012),(240,0)]})
mood('scared',120,{'rotation':[(0,0),(30,0.01),(60,-0.01),(90,0.01),(120,0)]})
# ---------- talking ----------
seq=[1,3,0,2,3,1,0,2]
anim('talk_off',10,{**{p+'Mouth':{'opacity':[(0,1,'hold')]} for p in POSES},**{p+f'Talk{i}':{'opacity':[(0,0,'hold')]} for p in POSES for i in range(4)}})
anim('talk_on',48,{**{p+'Mouth':{'opacity':[(0,0,'hold')]} for p in POSES},**{p+f'Talk{n}':{'opacity':[(i*6,1 if s==n else 0,'hold') for i,s in enumerate(seq)]} for p in POSES for n in range(4)}},'loop')
# ---------- touch ----------
anim('touch_rest',10,{'Okio':{'y':[(0,FY,'hold')]}})
pet={}
for p in POSES:
    pet[p+'Head']={'rotation':rel(p,'Head',[(0,0),(18,0.12),(40,0.12),(70,0)])}
    if P[p]['hasTail']:
        pet[p+'Tail1']={'rotation':rel(p,'Tail1',[(0,0),(12,-0.3),(24,0.15),(36,-0.3),(48,0.15),(70,0)])}
        pet[p+'Tail2']={'rotation':rel(p,'Tail2',[(0,0),(16,0.3),(28,-0.35),(40,0.3),(52,-0.35),(70,0)])}
anim('pet',70,pet)
anim('startle',40,{p+'Head':{'rotation':rel(p,'Head',[(0,0),(8,-0.1),(40,0)])} for p in POSES})
# ---------- state machine ----------
sm=nid(); iM=nid(); iT=nid(); iP=nid(); iTap=nid()
def layer(name,states,entry,tr):
    o=f'<StateMachineLayer name="{name}" id="{nid()}"><AnyState x="0" y="-150"/><ExitState x="1200" y="-150"/><EntryState x="0" y="0"><StateTransition stateToId="{entry}"/></EntryState>'
    for sid,x,y,a in states: o+=f'<AnimationState x="{x}" y="{y}" animationId="{AID[a]}" id="{sid}">'+''.join(tr.get(sid,[]))+'</AnimationState>'
    return o+'</StateMachineLayer>'
L=[]
s=nid(); L.append(layer('Idle',[(s,200,0,'idle')],s,{}))
s=nid(); L.append(layer('Blink',[(s,200,0,'blink')],s,{}))
ORDER=['bored','happy','sad','scared','wow','sarcastic']   # mood input: 0 bored, 1 happy, 2 sad, 3 scared, 4 wow, 5 sarcastic
ms=[nid() for _ in ORDER]
L.append(layer('Mood',[(ms[i],200+i*160,120,'mood_'+m) for i,m in enumerate(ORDER)],ms[0],
  {ms[i]:[f'<StateTransition stateToId="{ms[j]}" duration="220"><TransitionNumberCondition inputId="{iM}" opValue="equal" value="{j}"/></StateTransition>' for j in range(6) if j!=i] for i in range(6)}))
off,on=nid(),nid()
L.append(layer('Talk',[(off,200,0,'talk_off'),(on,400,0,'talk_on')],off,{off:[f'<StateTransition stateToId="{on}"><TransitionBoolCondition inputId="{iT}" opValue="equal"/></StateTransition>'],on:[f'<StateTransition stateToId="{off}"><TransitionBoolCondition inputId="{iT}" opValue="notEqual"/></StateTransition>']}))
r,p,t=nid(),nid(),nid(); back='<StateTransition stateToId="{}" enableExitTime="true" exitTimeIsPercetange="true" exitTime="100"/>'
L.append(layer('Touch',[(r,200,0,'touch_rest'),(p,400,-80,'pet'),(t,400,80,'startle')],r,{r:[f'<StateTransition stateToId="{p}"><TransitionTriggerCondition inputId="{iP}"/></StateTransition>',f'<StateTransition stateToId="{t}"><TransitionTriggerCondition inputId="{iTap}"/></StateTransition>'],p:[back.format(r)],t:[back.format(r)]}))
machine=f'<StateMachine name="Okio" id="{sm}"><StateMachineNumber name="mood" id="{iM}"/><StateMachineBool name="talking" id="{iT}"/><StateMachineTrigger name="pet" id="{iP}"/><StateMachineTrigger name="tap" id="{iTap}"/>'+''.join(L)+'</StateMachine>'
doc=f'''<Rive version="1" kind="fragment">
<Artboard defaultStateMachineId="{sm}" styleId="0:3" width="532" height="520" name="Okio" id="0:2">
<LayoutComponentStyle name="Artboard Style" id="0:3"/>
{open('tree2.rml').read()}
{machine}
{chr(10).join(anims)}
</Artboard>
{open('assets2.rml').read()}</Rive>
'''
open('okio/okio.rml','w').write(doc); json.dump({'mood':iM,'talking':iT},open('inputs.json','w')); print('ok',iM,iT)
