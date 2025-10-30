# Django project (myproject)

Bu klasör `myproject` adında minimal bir Django projesi içerir.

Kurulum ve çalıştırma (Windows, varsayılan sağlanan Python ortamı):

```cmd
C:\Users\realb\Envs\sanal-ortam-1\Scripts\python.exe -m pip install -r requirements.txt
C:\Users\realb\Envs\sanal-ortam-1\Scripts\python.exe manage.py migrate
C:\Users\realb\Envs\sanal-ortam-1\Scripts\python.exe manage.py runserver
```

Notlar:
- Geliştirme amaçlı olarak DEBUG=True ayarlanmıştır.
- Üretime almadan önce `SECRET_KEY` değerini değiştirin ve DEBUG=False yapın.
