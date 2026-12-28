from playwright.sync_api import sync_playwright
import json,base64,os,wave,struct,math
from pathlib import Path
Path('/tmp').mkdir(exist_ok=True)
with wave.open('/tmp/bezza-test-tone.wav','wb') as w:
 w.setnchannels(2);w.setsampwidth(2);w.setframerate(22050);w.writeframes(b''.join(struct.pack('<hh',int(1000*math.sin(2*math.pi*100*i/22050)),int(1000*math.sin(2*math.pi*100*i/22050))) for i in range(22050*12)))
Path('test-output').mkdir(exist_ok=True)
png=base64.b64decode('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVQIHWP4z8DwHwAFgAI/ScLbtAAAAABJRU5ErkJggg==')
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH') or None,args=['--no-sandbox','--disable-dev-shm-usage','--no-zygote','--single-process'])
 c=b.new_context(viewport={'width':1280,'height':720},geolocation={'latitude':1.4927,'longitude':103.7414,'accuracy':15},permissions=['geolocation'])
 pg=c.new_page();pg.set_default_timeout(8000);errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
 # Real external access checked separately, tests use deterministic fixture responses.
 pg.route('https://tile.openstreetmap.org/**',lambda r:r.abort())
 pg.route('https://nominatim.openstreetmap.org/**',lambda r:r.fulfill(json=[{'display_name':'Test destination, Johor','name':'Test destination','lat':'1.50','lon':'103.75'}]))
 coords=[[103.7414,1.4927],[103.745,1.496],[103.75,1.50]]
 route={'code':'Ok','routes':[{'distance':1400,'duration':240,'geometry':{'coordinates':coords,'type':'LineString'},'legs':[{'steps':[{'name':'Test road','distance':1400,'duration':240,'maneuver':{'type':'depart','location':coords[0]},'geometry':{'coordinates':coords,'type':'LineString'}},{'name':'','distance':0,'duration':0,'maneuver':{'type':'arrive','location':coords[-1]},'geometry':{'coordinates':[coords[-1]],'type':'LineString'}}]}]}]}
 pg.route('https://router.project-osrm.org/**',lambda r:r.fulfill(json=route))
 pg.route('https://geocoding-api.open-meteo.com/**',lambda r:r.fulfill(json={'results':[{'name':'Johor Bahru','country':'Malaysia','country_code':'MY','latitude':1.49,'longitude':103.74}]}))
 pg.route('https://api.open-meteo.com/**',lambda r:r.fulfill(json={'current':{'temperature_2m':29.1,'weather_code':2,'wind_speed_10m':4,'time':'2026-12-28T12:00'}}))
 pg.goto('http://127.0.0.1:8765/');pg.wait_for_timeout(900);pg.screenshot(path='test-output/Bezza_OS_V4_Home.png');print('home',pg.locator('h1').all_text_contents())
 def dock(x): pg.locator('.dock-item').get_by_text(x,exact=True).click();pg.wait_for_timeout(350)
 dock('Music');pg.locator('input[type=file]').first.set_input_files('/tmp/bezza-test-tone.wav');pg.get_by_text('bezza-test-tone',exact=True).first.wait_for();pg.get_by_role('button',name='Play',exact=True).click();pg.wait_for_timeout(600);assert pg.locator('audio').evaluate('(a)=>!a.paused&&a.currentTime>0')
 dock('Home');pg.get_by_role('button',name='Sound Studio',exact=True).click();pg.wait_for_timeout(600);assert pg.locator('audio').evaluate('(a)=>!a.paused&&a.currentTime>0')
 pg.get_by_role('combobox',name='Equaliser preset').select_option('EDM');assert pg.evaluate("JSON.parse(localStorage.getItem('bezza-v3-tune')).eq[0]")==5
 pg.screenshot(path='test-output/Bezza_OS_V4_Sound.png');print('media+dsp PASS')
 dock('Navigation');pg.get_by_role('button',name='Location',exact=True).click();pg.wait_for_timeout(1000);pg.get_by_role('textbox',name='Search destination or coordinates').fill('Test destination');pg.get_by_role('button',name='Search places').click();pg.get_by_text('Test destination',exact=True).first.click();pg.get_by_role('button',name='Calculate route').click();pg.get_by_role('button',name='Start guidance').wait_for();pg.screenshot(path='test-output/Bezza_OS_V4_Navigation_Fixture.png');pg.get_by_role('button',name='Send to phone').click();pg.get_by_alt_text('QR code for Google Maps destination').wait_for();pg.get_by_role('button',name='Close handoff').click();pg.get_by_role('button',name='Start guidance').click();pg.wait_for_timeout(400);pg.get_by_role('button',name='Stop guidance').click();print('location/search/route/guidance/QR fixture PASS')
 dock('Apps');pg.get_by_role('button',name='Weather Live lookup').click();pg.get_by_role('button',name='Look up').click();pg.get_by_text('29°C',exact=True).wait_for();print('weather fixture PASS')
 dock('Apps');pg.get_by_role('button',name='Diagnostics Browser checks').click();pg.get_by_text('Device diagnostics',exact=True).wait_for();pg.screenshot(path='test-output/Bezza_OS_V4_Diagnostics.png');print('diagnostics PASS')
 dock('Android Auto');pg.get_by_text('Receiver status: unverified').wait_for();pg.screenshot(path='test-output/Bezza_OS_V4_Android_Auto.png');dock('CarPlay');pg.get_by_text('Receiver status: unverified').wait_for();dock('Home');pg.get_by_role('button',name='Switch to day mode').click();pg.wait_for_timeout(400);assert pg.locator('.screen.light').count()==1
 pg.get_by_role('button',name='Customise vehicle colour').click();pg.wait_for_timeout(300);print('vehicle studio',pg.locator('h1').all_text_contents());dock('Home')
 print('service worker',pg.evaluate("navigator.serviceWorker.controller!==null"));c.set_offline(True);pg.reload();pg.wait_for_timeout(1000);assert pg.locator('.dashboard').count()==1;print('offline reload PASS')
 print('page errors',errs);assert not errs
 b.close()
