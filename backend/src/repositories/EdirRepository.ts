import { EdirModel, IEdirDocument } from '../models/EdirModel.js';
import { Edir } from '../domain/Edir.js';

export class EdirRepository {
  private mapToEntity(doc: IEdirDocument): Edir {
    return new Edir(
      doc._id.toString(),
      doc.name,
      doc.location,
      doc.contact,
      doc.defaultMonthlyAmount,
      doc.currency,
      (doc as any).createdAt,
      (doc as any).updatedAt
    );
  }

  async save(edir: Edir): Promise<Edir> {
    const data = {
      name: edir.name,
      location: edir.location,
      contact: edir.contact,
      defaultMonthlyAmount: edir.defaultMonthlyAmount,
      currency: edir.currency,
    };

    if (edir.id) {
      const doc = await EdirModel.findByIdAndUpdate(edir.id, data, { new: true });
      if (!doc) throw new Error('Edir not found');
      return this.mapToEntity(doc);
    } else {
      const doc = await EdirModel.create(data);
      return this.mapToEntity(doc);
    }
  }

  async findById(id: string): Promise<Edir | null> {
    const doc = await EdirModel.findById(id);
    return doc ? this.mapToEntity(doc) : null;
  }
}
