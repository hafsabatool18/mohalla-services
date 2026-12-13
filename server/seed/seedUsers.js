import User from '../models/user.model.js';

const PASSWORD = '123456';

export default async function seedUsers() {
  const make = (name, email, phone, role, isActive = true) =>
    User.create({ name, email, password: PASSWORD, phone, role, isActive });

  const admin = await make('Admin', 'admin@mohalla.pk', '03000000000', 'admin');
  const ayesha = await make('Ayesha Khan', 'customer@mohalla.pk', '03001111111', 'customer');
  const bilalU = await make('Bilal Ahmed', 'provider@mohalla.pk', '03002222222', 'provider');
  const usmanU = await make('Usman Ali', 'usman@mohalla.pk', '03003333333', 'provider');
  const hinaU = await make('Hina Sheikh', 'pending@mohalla.pk', '03004444444', 'provider');
  const zubairU = await make('Zubair Raza', 'rejected@mohalla.pk', '03005555555', 'provider');
  const kamran = await make('Kamran Butt', 'kamran@mohalla.pk', '03006666666', 'customer', false);

  // The other seed files look these users up by these names
  return { admin, ayesha, bilalU, usmanU, hinaU, zubairU, kamran };
}
