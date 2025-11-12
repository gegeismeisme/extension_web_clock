# WebClock Extension Plan / WebClock �������������ƻ�

## 1. Vision / Ը��
- **Goal**: Deliver a Chrome/Edge extension that behaves like a ��school bell + mobile timer studio��, covering ad-hoc countdowns, class timetables, interval focus cycles, and per-device sound control.
- **Ŀ��**���������ֻ����ӡ�У԰����������ʱ�����������������ṩ�����ԡ����ӻ������Զ�����Ƶ���������顣

## 2. Personas / �û�����
1. Campus admin �C �γ̱�����ģ�塢���컯��Ƶ��
2. Remote worker �C 40/10 ѭ�������ٵ���ʱ��
3. ��ͥ/ѧ�� �C �򵥵���ʱ���ǰ���ѣ���Ӣ˫�

## 3. Current Scope & Status
| ���ܿ� | ״̬ |
| --- | --- |
| MV3 + React + Zustand + Tailwind �ܹ� | ? |
| Settings tab��Quick/Timetable/Interval/Sounds/Preferences�� | ? |
| ���ݲ㣺����ʱ/�γ̱�/���/����/ƫ�� | ? |
| Quick Timer ģ�� + ����ʱʣ��/���� | ? |
| Timetable ����/����/��� + ��ģ�� | ? |
| Interval �ര�� & Focus ͳ�� | ? |
| Background alarms + offscreen ��Ƶ + ֪ͨ | ? |
| ������/�����л� & ͼ��ֱ�� settings | ? |
| QA & Packaging | ? |

## 4. Backlog  
- [x] MV3 scaffold + Vite/React/TS setup
- [x] Settings tab (���� + ��ģ��)
- [x] Background alarm engine + notification/offscreen audio
- [x] Audio handler��ϵͳ�� + �����ϴ���
- [x] Localization + theme presets
- [x] Quick Timer ģ�� + ����ʱʣ��չʾ
- [x] Timetable ����/����/��ģ�����
- [x] Interval �ര�� & Focus ����
- [ ] QA suites���㷨 & i18n & E2E��
- [ ] Packaging & store assets

## 5. Roadmap�������ӽǣ�
1. **Quick Timer** �C ģ�塢������Ϣ������ ?
2. **Timetable Pro** �C ģ��⡢����/����/��ա��������� ?
3. **Interval & Focus Lab** �C �ര�� + ͳ�� ?
4. **Sounds & Notifications** �C ����/Ĭ������/������Ч + ֪ͨ����
5. **Launch-ready** �C QA��Lighthouse/ARIA���̵��ʲ�

## 6. Tech Notes
- ״̬�㣺Zustand + `chrome.storage.sync` �־û���
- ������service worker ���� alarms/notifications + offscreen ������Ƶ��
- UI��`settings.html` ��ҳ����̨ + �������� + ������
- i18n���Խ� Provider������ React 19 �� `react-i18next` ��ͻ��

## 7. Risks & Mitigation
- ����׼ȷ�ԣ����� `calculateUpcomingEvents` ���⣬���� lead reminder/ѭ�����ӡ�
- ������������ offscreen + alarms��������ע Chrome ���Ա仯��
- ��Ƶ��Ȩ��Ĭ����Чʹ�� CC0/���ƣ��ϴ��ļ������ش洢��
- ���Ӷȣ�ͨ������ & ģ�廯��Ʊ�������������

## 8. Next Steps
1. Sounds������ & ��ΪĬ�� + ����ʾ���⡣
2. ֪ͨ�����飨badge/֪ͨ����/��ѡ���
3. QA/Lighthouse �Զ��ű���
4. Packaging & store assets��

