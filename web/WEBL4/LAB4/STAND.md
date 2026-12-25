# Стенд для задания 15

- Spring Framework: 6.1.14
- Spring Session JDBC: 3.3.4
- JDK: 21
- СУБД: H2 2.3.232 (встроенная, in-memory)
- WildFly: 42.0.0.Final
- ОС: Windows 11
- Браузер: Chrome 131

## Топология
WildFly (standalone) → Spring MVC → Spring Session JDBC → H2 (in-memory)

## Команды запуска
bin/standalone.bat -b 0.0.0.0 -Djboss.socket.binding.port-offset=100